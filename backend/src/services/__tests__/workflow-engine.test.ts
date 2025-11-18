import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient, WorkflowStatus, TaskStatus } from '@prisma/client';
import { WorkflowEngine } from '../workflow-engine';

// Mock Prisma Client
vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(),
  WorkflowStatus: {
    RUNNING: 'RUNNING',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED',
  },
  TaskStatus: {
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
  },
}));

describe('WorkflowEngine', () => {
  let prisma: PrismaClient;
  let engine: WorkflowEngine;

  beforeEach(() => {
    prisma = new PrismaClient();
    engine = new WorkflowEngine(prisma);
  });

  describe('startWorkflow', () => {
    it('should throw error if workflow definition not found', async () => {
      vi.spyOn(prisma.workflowDefinition, 'findUnique').mockResolvedValue(null);

      await expect(engine.startWorkflow('non-existent', {})).rejects.toThrow(
        'Workflow definition not found: non-existent'
      );
    });

    it('should create instance and first step tasks for valid workflow', async () => {
      const mockDefinition = {
        id: 'def-1',
        key: 'test-workflow',
        name: 'Test Workflow',
        description: null,
        stepsJson: {
          steps: [
            {
              type: 'serial',
              approvers: [{ email: 'approver1@test.com', role: 'Manager' }],
            },
          ],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockInstance = {
        id: 'instance-1',
        definitionId: 'def-1',
        externalRefJson: { type: 'test', id: '123' },
        status: WorkflowStatus.RUNNING,
        createdAt: new Date(),
        completedAt: null,
      };

      vi.spyOn(prisma.workflowDefinition, 'findUnique').mockResolvedValue(mockDefinition as any);
      vi.spyOn(prisma.workflowInstance, 'create').mockResolvedValue(mockInstance as any);
      vi.spyOn(prisma.approvalTask, 'createMany').mockResolvedValue({ count: 1 });

      const instanceId = await engine.startWorkflow('test-workflow', { type: 'test', id: '123' });

      expect(instanceId).toBe('instance-1');
      expect(prisma.approvalTask.createMany).toHaveBeenCalledWith({
        data: [
          {
            instanceId: 'instance-1',
            stepIndex: 0,
            assigneeEmail: 'approver1@test.com',
            status: TaskStatus.PENDING,
          },
        ],
      });
    });
  });

  describe('processTaskDecision', () => {
    it('should throw error if task not found', async () => {
      vi.spyOn(prisma.approvalTask, 'findUnique').mockResolvedValue(null);

      await expect(engine.processTaskDecision('task-1', 'approved')).rejects.toThrow(
        'Task not found'
      );
    });

    it('should throw error if task already decided', async () => {
      const mockTask = {
        id: 'task-1',
        instanceId: 'instance-1',
        stepIndex: 0,
        assigneeEmail: 'approver@test.com',
        status: TaskStatus.APPROVED,
        decidedAt: new Date(),
        comment: null,
        createdAt: new Date(),
        instance: {
          id: 'instance-1',
          definitionId: 'def-1',
          externalRefJson: {},
          status: WorkflowStatus.RUNNING,
          createdAt: new Date(),
          completedAt: null,
          definition: {
            id: 'def-1',
            key: 'test',
            name: 'Test',
            description: null,
            stepsJson: { steps: [] },
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      };

      vi.spyOn(prisma.approvalTask, 'findUnique').mockResolvedValue(mockTask as any);

      await expect(engine.processTaskDecision('task-1', 'approved')).rejects.toThrow(
        'Task already decided'
      );
    });
  });
});
