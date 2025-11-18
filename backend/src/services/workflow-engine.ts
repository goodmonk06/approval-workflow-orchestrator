import { PrismaClient, WorkflowStatus, TaskStatus } from '@prisma/client';
import { WorkflowStep } from '../types/workflow';

export class WorkflowEngine {
  constructor(private prisma: PrismaClient) {}

  /**
   * Start a new workflow instance and create initial approval tasks
   */
  async startWorkflow(
    workflowKey: string,
    externalRef: Record<string, any>
  ): Promise<string> {
    const definition = await this.prisma.workflowDefinition.findUnique({
      where: { key: workflowKey },
    });

    if (!definition) {
      throw new Error(`Workflow definition not found: ${workflowKey}`);
    }

    const steps = (definition.stepsJson as any).steps as WorkflowStep[];

    if (!steps || steps.length === 0) {
      throw new Error('Workflow has no steps defined');
    }

    // Create workflow instance
    const instance = await this.prisma.workflowInstance.create({
      data: {
        definitionId: definition.id,
        externalRefJson: externalRef,
        status: WorkflowStatus.RUNNING,
      },
    });

    // Create tasks for the first step
    await this.createTasksForStep(instance.id, 0, steps[0]);

    return instance.id;
  }

  /**
   * Create approval tasks for a specific step
   */
  private async createTasksForStep(
    instanceId: string,
    stepIndex: number,
    step: WorkflowStep
  ): Promise<void> {
    const tasks = step.approvers.map((approver) => ({
      instanceId,
      stepIndex,
      assigneeEmail: approver.email,
      status: TaskStatus.PENDING,
    }));

    await this.prisma.approvalTask.createMany({
      data: tasks,
    });

    // TODO: Send email notifications to approvers (stub for now)
    console.log(`Created ${tasks.length} tasks for step ${stepIndex}:`,
      step.approvers.map(a => a.email).join(', '));
  }

  /**
   * Process an approval or rejection and progress the workflow if needed
   */
  async processTaskDecision(
    taskId: string,
    decision: 'approved' | 'rejected',
    comment?: string
  ): Promise<void> {
    const task = await this.prisma.approvalTask.findUnique({
      where: { id: taskId },
      include: {
        instance: {
          include: {
            definition: true,
          },
        },
      },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    if (task.status !== TaskStatus.PENDING) {
      throw new Error('Task already decided');
    }

    // Update task
    await this.prisma.approvalTask.update({
      where: { id: taskId },
      data: {
        status: decision === 'approved' ? TaskStatus.APPROVED : TaskStatus.REJECTED,
        decidedAt: new Date(),
        comment,
      },
    });

    // Check if we should progress the workflow
    await this.checkAndProgressWorkflow(task.instance.id);
  }

  /**
   * Check if workflow should progress to next step or complete
   */
  private async checkAndProgressWorkflow(instanceId: string): Promise<void> {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: {
        definition: true,
        tasks: true,
      },
    });

    if (!instance || instance.status !== WorkflowStatus.RUNNING) {
      return;
    }

    const steps = (instance.definition.stepsJson as any).steps as WorkflowStep[];
    const currentStepIndex = Math.max(...instance.tasks.map((t) => t.stepIndex));
    const currentStep = steps[currentStepIndex];

    // Get tasks for current step
    const currentStepTasks = instance.tasks.filter(
      (t) => t.stepIndex === currentStepIndex
    );

    // Check for any rejections
    const hasRejection = currentStepTasks.some(
      (t) => t.status === TaskStatus.REJECTED
    );

    if (hasRejection) {
      // Workflow is rejected
      await this.prisma.workflowInstance.update({
        where: { id: instanceId },
        data: {
          status: WorkflowStatus.REJECTED,
          completedAt: new Date(),
        },
      });
      console.log(`Workflow instance ${instanceId} rejected`);
      return;
    }

    // Check if current step is complete
    const isStepComplete = this.isStepComplete(currentStep, currentStepTasks);

    if (!isStepComplete) {
      return; // Still waiting for approvals
    }

    // Current step is complete, move to next step or complete workflow
    const nextStepIndex = currentStepIndex + 1;

    if (nextStepIndex < steps.length) {
      // Create tasks for next step
      await this.createTasksForStep(instanceId, nextStepIndex, steps[nextStepIndex]);
      console.log(`Workflow instance ${instanceId} progressed to step ${nextStepIndex}`);
    } else {
      // Workflow is complete
      await this.prisma.workflowInstance.update({
        where: { id: instanceId },
        data: {
          status: WorkflowStatus.COMPLETED,
          completedAt: new Date(),
        },
      });
      console.log(`Workflow instance ${instanceId} completed`);
    }
  }

  /**
   * Check if a step is complete based on its type (serial/parallel)
   */
  private isStepComplete(
    step: WorkflowStep,
    tasks: Array<{ status: TaskStatus }>
  ): boolean {
    if (step.type === 'serial') {
      // For serial, need at least one approval and check them in order
      // For simplicity, we'll require all to be approved
      return tasks.every((t) => t.status === TaskStatus.APPROVED);
    } else {
      // For parallel, all must be approved
      return tasks.every((t) => t.status === TaskStatus.APPROVED);
    }
  }

  /**
   * Get workflow instance with full details
   */
  async getInstanceDetails(instanceId: string) {
    return this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: {
        definition: true,
        tasks: {
          orderBy: [{ stepIndex: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });
  }

  /**
   * List all workflow instances
   */
  async listInstances(options?: {
    status?: WorkflowStatus;
    limit?: number;
    offset?: number;
  }) {
    return this.prisma.workflowInstance.findMany({
      where: options?.status ? { status: options.status } : undefined,
      include: {
        definition: true,
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 5, // Just show recent tasks in list view
        },
      },
      orderBy: { createdAt: 'desc' },
      take: options?.limit || 50,
      skip: options?.offset || 0,
    });
  }

  /**
   * Get tasks assigned to a specific email
   */
  async getTasksForUser(email: string, statusFilter?: TaskStatus) {
    return this.prisma.approvalTask.findMany({
      where: {
        assigneeEmail: email,
        status: statusFilter || TaskStatus.PENDING,
      },
      include: {
        instance: {
          include: {
            definition: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
