import { PrismaClient, Priority, WorkflowStatus, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with rich data...\n');

  // ============================================================================
  // 1. Create Workflow Definitions
  // ============================================================================

  console.log('📋 Creating workflow definitions...');

  const purchaseRequestWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'purchase-request' },
    update: {},
    create: {
      key: 'purchase-request',
      name: 'Purchase Request Approval',
      description: 'Two-step approval workflow for purchase requests',
      category: 'procurement',
      isActive: true,
      createdBy: 'admin@company.com',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: 'manager@company.com', role: 'Manager' }],
          },
          {
            type: 'serial',
            approvers: [{ email: 'finance@company.com', role: 'Finance Director' }],
          },
        ],
      },
    },
  });

  const expenseReportWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'expense-report' },
    update: {},
    create: {
      key: 'expense-report',
      name: 'Expense Report Approval',
      description: 'Parallel approval workflow for expense reports',
      category: 'finance',
      isActive: true,
      createdBy: 'admin@company.com',
      stepsJson: {
        steps: [
          {
            type: 'parallel',
            approvers: [
              { email: 'manager@company.com', role: 'Direct Manager' },
              { email: 'hr@company.com', role: 'HR Representative' },
            ],
          },
          {
            type: 'serial',
            approvers: [{ email: 'cfo@company.com', role: 'CFO' }],
          },
        ],
      },
    },
  });

  const contractApprovalWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'contract-approval' },
    update: {},
    create: {
      key: 'contract-approval',
      name: 'Contract Approval',
      description: 'Multi-step contract approval with parallel legal and finance review',
      category: 'legal',
      isActive: true,
      createdBy: 'admin@company.com',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: 'department-head@company.com', role: 'Department Head' }],
          },
          {
            type: 'parallel',
            approvers: [
              { email: 'legal@company.com', role: 'Legal Counsel' },
              { email: 'finance@company.com', role: 'Finance Director' },
            ],
          },
          {
            type: 'serial',
            approvers: [{ email: 'ceo@company.com', role: 'CEO' }],
          },
        ],
      },
    },
  });

  const hiringApprovalWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'hiring-approval' },
    update: {},
    create: {
      key: 'hiring-approval',
      name: 'Hiring Approval',
      description: 'Approval workflow for new hire requests',
      category: 'hr',
      isActive: true,
      createdBy: 'hr@company.com',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: 'manager@company.com', role: 'Hiring Manager' }],
          },
          {
            type: 'parallel',
            approvers: [
              { email: 'hr@company.com', role: 'HR Director' },
              { email: 'finance@company.com', role: 'Finance (Budget)' },
            ],
          },
          {
            type: 'serial',
            approvers: [{ email: 'ceo@company.com', role: 'CEO' }],
          },
        ],
      },
    },
  });

  const capitalExpenseWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'capital-expense' },
    update: {},
    create: {
      key: 'capital-expense',
      name: 'Capital Expense Approval',
      description: 'Approval for large capital expenditures over $50k',
      category: 'finance',
      isActive: true,
      createdBy: 'finance@company.com',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: 'department-head@company.com', role: 'Department Head' }],
          },
          {
            type: 'serial',
            approvers: [{ email: 'cfo@company.com', role: 'CFO' }],
          },
          {
            type: 'parallel',
            approvers: [
              { email: 'ceo@company.com', role: 'CEO' },
              { email: 'finance@company.com', role: 'Finance Committee' },
            ],
          },
        ],
      },
    },
  });

  console.log(`✅ Created ${5} workflow definitions\n`);

  // ============================================================================
  // 2. Create Workflow Versions (Change History)
  // ============================================================================

  console.log('📝 Creating workflow versions...');

  await prisma.workflowVersion.create({
    data: {
      definitionId: purchaseRequestWorkflow.id,
      version: 1,
      stepsJson: purchaseRequestWorkflow.stepsJson,
      changeNotes: 'Initial version',
      createdBy: 'admin@company.com',
    },
  });

  await prisma.workflowVersion.create({
    data: {
      definitionId: contractApprovalWorkflow.id,
      version: 1,
      stepsJson: contractApprovalWorkflow.stepsJson,
      changeNotes: 'Initial version',
      createdBy: 'admin@company.com',
    },
  });

  console.log(`✅ Created workflow versions\n`);

  // ============================================================================
  // 3. Create Workflow Templates
  // ============================================================================

  console.log('📋 Creating workflow templates...');

  await prisma.workflowTemplate.create({
    data: {
      name: 'Simple Approval Template',
      description: 'A simple one-step approval template',
      category: 'general',
      isPublic: true,
      parametersJson: {
        approverEmail: { type: 'string', required: true, description: 'Approver email address' },
        approverRole: { type: 'string', required: false, description: 'Approver role/title' },
      },
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: '{{approverEmail}}', role: '{{approverRole}}' }],
          },
        ],
      },
      createdBy: 'admin@company.com',
    },
  });

  await prisma.workflowTemplate.create({
    data: {
      name: 'Manager + Executive Template',
      description: 'Two-step approval: manager then executive',
      category: 'general',
      isPublic: true,
      parametersJson: {
        managerEmail: { type: 'string', required: true },
        executiveEmail: { type: 'string', required: true },
      },
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [{ email: '{{managerEmail}}', role: 'Manager' }],
          },
          {
            type: 'serial',
            approvers: [{ email: '{{executiveEmail}}', role: 'Executive' }],
          },
        ],
      },
      createdBy: 'admin@company.com',
    },
  });

  console.log(`✅ Created workflow templates\n`);

  // ============================================================================
  // 4. Create Approval Policies
  // ============================================================================

  console.log('⚙️  Creating approval policies...');

  await prisma.approvalPolicy.create({
    data: {
      definitionId: purchaseRequestWorkflow.id,
      name: 'High Value Purchase Policy',
      description: 'Add CEO approval for purchases over $10,000',
      conditionsJson: {
        field: 'amount',
        operator: 'greater_than',
        value: 10000,
      },
      modificationsJson: {
        addStep: {
          type: 'serial',
          approvers: [{ email: 'ceo@company.com', role: 'CEO' }],
          position: 'end',
        },
      },
      priority: 100,
      isActive: true,
    },
  });

  await prisma.approvalPolicy.create({
    data: {
      definitionId: expenseReportWorkflow.id,
      name: 'International Expense Policy',
      description: 'Add finance review for international expenses',
      conditionsJson: {
        field: 'type',
        operator: 'equals',
        value: 'international',
      },
      modificationsJson: {
        addApprover: {
          stepIndex: 0,
          approver: { email: 'finance@company.com', role: 'International Finance' },
        },
      },
      priority: 50,
      isActive: true,
    },
  });

  console.log(`✅ Created approval policies\n`);

  // ============================================================================
  // 5. Create Workflow Instances (Various States)
  // ============================================================================

  console.log('🔄 Creating workflow instances...');

  // Instance 1: Completed Purchase Request
  const instance1 = await prisma.workflowInstance.create({
    data: {
      definitionId: purchaseRequestWorkflow.id,
      externalRefJson: {
        type: 'purchase_request',
        id: 'PR-2024-001',
        amount: 5000,
        description: 'New office furniture for engineering team',
        requestedBy: 'john.doe@company.com',
      },
      status: WorkflowStatus.COMPLETED,
      priority: Priority.NORMAL,
      currentStepIndex: 2,
      startedBy: 'john.doe@company.com',
      createdAt: new Date('2024-01-15T10:00:00Z'),
      completedAt: new Date('2024-01-17T14:30:00Z'),
    },
  });

  await prisma.approvalTask.createMany({
    data: [
      {
        instanceId: instance1.id,
        stepIndex: 0,
        assigneeEmail: 'manager@company.com',
        assigneeRole: 'Manager',
        status: TaskStatus.APPROVED,
        decidedAt: new Date('2024-01-16T09:00:00Z'),
        comment: 'Approved - needed for new hires',
        createdAt: new Date('2024-01-15T10:00:00Z'),
      },
      {
        instanceId: instance1.id,
        stepIndex: 1,
        assigneeEmail: 'finance@company.com',
        assigneeRole: 'Finance Director',
        status: TaskStatus.APPROVED,
        decidedAt: new Date('2024-01-17T14:30:00Z'),
        comment: 'Budget approved',
        createdAt: new Date('2024-01-16T09:00:00Z'),
      },
    ],
  });

  // Instance 2: Running Expense Report
  const instance2 = await prisma.workflowInstance.create({
    data: {
      definitionId: expenseReportWorkflow.id,
      externalRefJson: {
        type: 'expense_report',
        id: 'EXP-2024-042',
        amount: 2500,
        description: 'Q1 Conference Travel',
        requestedBy: 'jane.smith@company.com',
      },
      status: WorkflowStatus.RUNNING,
      priority: Priority.NORMAL,
      currentStepIndex: 0,
      startedBy: 'jane.smith@company.com',
      createdAt: new Date('2024-02-01T08:00:00Z'),
    },
  });

  await prisma.approvalTask.createMany({
    data: [
      {
        instanceId: instance2.id,
        stepIndex: 0,
        assigneeEmail: 'manager@company.com',
        assigneeRole: 'Direct Manager',
        status: TaskStatus.PENDING,
        createdAt: new Date('2024-02-01T08:00:00Z'),
        dueAt: new Date('2024-02-08T17:00:00Z'),
      },
      {
        instanceId: instance2.id,
        stepIndex: 0,
        assigneeEmail: 'hr@company.com',
        assigneeRole: 'HR Representative',
        status: TaskStatus.PENDING,
        createdAt: new Date('2024-02-01T08:00:00Z'),
        dueAt: new Date('2024-02-08T17:00:00Z'),
      },
    ],
  });

  // Instance 3: Rejected Contract
  const instance3 = await prisma.workflowInstance.create({
    data: {
      definitionId: contractApprovalWorkflow.id,
      externalRefJson: {
        type: 'contract',
        id: 'CONTRACT-2024-008',
        vendor: 'Acme Software Inc',
        value: 75000,
        duration: '12 months',
      },
      status: WorkflowStatus.REJECTED,
      priority: Priority.HIGH,
      currentStepIndex: 1,
      startedBy: 'procurement@company.com',
      createdAt: new Date('2024-01-20T11:00:00Z'),
      completedAt: new Date('2024-01-22T16:00:00Z'),
    },
  });

  await prisma.approvalTask.createMany({
    data: [
      {
        instanceId: instance3.id,
        stepIndex: 0,
        assigneeEmail: 'department-head@company.com',
        assigneeRole: 'Department Head',
        status: TaskStatus.APPROVED,
        decidedAt: new Date('2024-01-21T10:00:00Z'),
        comment: 'Looks good to me',
        createdAt: new Date('2024-01-20T11:00:00Z'),
      },
      {
        instanceId: instance3.id,
        stepIndex: 1,
        assigneeEmail: 'legal@company.com',
        assigneeRole: 'Legal Counsel',
        status: TaskStatus.REJECTED,
        decidedAt: new Date('2024-01-22T16:00:00Z'),
        comment: 'Terms not favorable - liability clauses need revision',
        createdAt: new Date('2024-01-21T10:00:00Z'),
      },
      {
        instanceId: instance3.id,
        stepIndex: 1,
        assigneeEmail: 'finance@company.com',
        assigneeRole: 'Finance Director',
        status: TaskStatus.PENDING,
        createdAt: new Date('2024-01-21T10:00:00Z'),
      },
    ],
  });

  // Instance 4: Urgent Purchase Request (Running)
  const instance4 = await prisma.workflowInstance.create({
    data: {
      definitionId: purchaseRequestWorkflow.id,
      externalRefJson: {
        type: 'purchase_request',
        id: 'PR-2024-055',
        amount: 15000,
        description: 'Emergency server replacement',
        requestedBy: 'it-ops@company.com',
      },
      status: WorkflowStatus.RUNNING,
      priority: Priority.URGENT,
      currentStepIndex: 0,
      startedBy: 'it-ops@company.com',
      createdAt: new Date(),
    },
  });

  await prisma.approvalTask.create({
    data: {
      instanceId: instance4.id,
      stepIndex: 0,
      assigneeEmail: 'manager@company.com',
      assigneeRole: 'Manager',
      status: TaskStatus.PENDING,
      createdAt: new Date(),
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    },
  });

  // Instance 5: Hiring Approval (Partially Complete)
  const instance5 = await prisma.workflowInstance.create({
    data: {
      definitionId: hiringApprovalWorkflow.id,
      externalRefJson: {
        type: 'hiring_request',
        id: 'HIRE-2024-012',
        position: 'Senior Software Engineer',
        department: 'Engineering',
        salary: 120000,
        startDate: '2024-03-01',
      },
      status: WorkflowStatus.RUNNING,
      priority: Priority.HIGH,
      currentStepIndex: 1,
      startedBy: 'hiring-manager@company.com',
      createdAt: new Date('2024-01-25T09:00:00Z'),
    },
  });

  const task5a = await prisma.approvalTask.create({
    data: {
      instanceId: instance5.id,
      stepIndex: 0,
      assigneeEmail: 'manager@company.com',
      assigneeRole: 'Hiring Manager',
      status: TaskStatus.APPROVED,
      decidedAt: new Date('2024-01-26T14:00:00Z'),
      comment: 'Excellent candidate, strongly recommend',
      createdAt: new Date('2024-01-25T09:00:00Z'),
    },
  });

  await prisma.approvalTask.createMany({
    data: [
      {
        instanceId: instance5.id,
        stepIndex: 1,
        assigneeEmail: 'hr@company.com',
        assigneeRole: 'HR Director',
        status: TaskStatus.APPROVED,
        decidedAt: new Date('2024-01-27T11:00:00Z'),
        comment: 'Approved - headcount available',
        createdAt: new Date('2024-01-26T14:00:00Z'),
      },
      {
        instanceId: instance5.id,
        stepIndex: 1,
        assigneeEmail: 'finance@company.com',
        assigneeRole: 'Finance (Budget)',
        status: TaskStatus.PENDING,
        createdAt: new Date('2024-01-26T14:00:00Z'),
      },
    ],
  });

  console.log(`✅ Created ${5} workflow instances with tasks\n`);

  // ============================================================================
  // 6. Add Comments
  // ============================================================================

  console.log('💬 Adding comments...');

  await prisma.comment.createMany({
    data: [
      {
        instanceId: instance2.id,
        authorEmail: 'jane.smith@company.com',
        authorName: 'Jane Smith',
        content: 'This expense is for the TechConf 2024 conference. All receipts attached.',
        createdAt: new Date('2024-02-01T08:15:00Z'),
      },
      {
        instanceId: instance2.id,
        authorEmail: 'manager@company.com',
        authorName: 'Alice Manager',
        content: 'Can you provide more details on the hotel costs?',
        createdAt: new Date('2024-02-02T10:00:00Z'),
      },
      {
        instanceId: instance5.id,
        authorEmail: 'hiring-manager@company.com',
        authorName: 'Hiring Manager',
        content: 'Candidate has 8 years experience in TypeScript and distributed systems.',
        createdAt: new Date('2024-01-25T10:00:00Z'),
      },
    ],
  });

  console.log(`✅ Added comments\n`);

  // ============================================================================
  // 7. Add Deadlines
  // ============================================================================

  console.log('⏰ Adding deadlines...');

  await prisma.deadline.createMany({
    data: [
      {
        instanceId: instance2.id,
        stepIndex: null, // Overall instance deadline
        dueAt: new Date('2024-02-15T17:00:00Z'),
        status: 'PENDING',
        escalationJson: {
          escalateTo: 'cfo@company.com',
          afterHours: 24,
        },
      },
      {
        instanceId: instance4.id,
        stepIndex: 0,
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: 'PENDING',
        escalationJson: {
          escalateTo: 'ceo@company.com',
          afterHours: 2,
        },
      },
    ],
  });

  console.log(`✅ Added deadlines\n`);

  // ============================================================================
  // 8. Add Tags
  // ============================================================================

  console.log('🏷️  Adding tags...');

  await prisma.workflowTag.createMany({
    data: [
      { definitionId: purchaseRequestWorkflow.id, tag: 'procurement' },
      { definitionId: purchaseRequestWorkflow.id, tag: 'finance' },
      { definitionId: expenseReportWorkflow.id, tag: 'expense' },
      { definitionId: expenseReportWorkflow.id, tag: 'reimbursement' },
      { definitionId: contractApprovalWorkflow.id, tag: 'legal' },
      { definitionId: contractApprovalWorkflow.id, tag: 'vendor' },
      { definitionId: hiringApprovalWorkflow.id, tag: 'hr' },
      { definitionId: hiringApprovalWorkflow.id, tag: 'recruiting' },
    ],
    skipDuplicates: true,
  });

  await prisma.instanceTag.createMany({
    data: [
      { instanceId: instance1.id, tag: 'completed' },
      { instanceId: instance1.id, tag: 'office-equipment' },
      { instanceId: instance2.id, tag: 'travel' },
      { instanceId: instance2.id, tag: 'conference' },
      { instanceId: instance3.id, tag: 'rejected' },
      { instanceId: instance3.id, tag: 'software-license' },
      { instanceId: instance4.id, tag: 'urgent' },
      { instanceId: instance4.id, tag: 'emergency' },
      { instanceId: instance5.id, tag: 'hiring' },
      { instanceId: instance5.id, tag: 'engineering' },
    ],
    skipDuplicates: true,
  });

  console.log(`✅ Added tags\n`);

  // ============================================================================
  // 9. Add Audit Logs
  // ============================================================================

  console.log('📊 Adding audit logs...');

  await prisma.auditLog.createMany({
    data: [
      {
        instanceId: instance1.id,
        eventType: 'instance.started',
        actorEmail: 'john.doe@company.com',
        actorName: 'John Doe',
        detailsJson: { workflowKey: 'purchase-request', amount: 5000 },
        createdAt: new Date('2024-01-15T10:00:00Z'),
      },
      {
        instanceId: instance1.id,
        taskId: (await prisma.approvalTask.findFirst({ where: { instanceId: instance1.id, stepIndex: 0 } }))!.id,
        eventType: 'task.approved',
        actorEmail: 'manager@company.com',
        actorName: 'Alice Manager',
        detailsJson: { decision: 'approved', comment: 'Approved - needed for new hires' },
        createdAt: new Date('2024-01-16T09:00:00Z'),
      },
      {
        instanceId: instance1.id,
        eventType: 'instance.completed',
        actorEmail: 'system',
        detailsJson: { finalStatus: 'completed' },
        createdAt: new Date('2024-01-17T14:30:00Z'),
      },
    ],
  });

  console.log(`✅ Added audit logs\n`);

  // ============================================================================
  // 10. Initialize Metrics
  // ============================================================================

  console.log('📈 Initializing workflow metrics...');

  await prisma.workflowMetrics.createMany({
    data: [
      {
        definitionId: purchaseRequestWorkflow.id,
        totalInstances: 2,
        completedInstances: 1,
        rejectedInstances: 0,
        runningInstances: 1,
        avgCompletionTimeMs: BigInt(2 * 24 * 60 * 60 * 1000), // 2 days
        avgTasksPerInstance: 2,
        lastInstanceAt: new Date(),
      },
      {
        definitionId: expenseReportWorkflow.id,
        totalInstances: 1,
        completedInstances: 0,
        rejectedInstances: 0,
        runningInstances: 1,
        lastInstanceAt: new Date('2024-02-01T08:00:00Z'),
      },
      {
        definitionId: contractApprovalWorkflow.id,
        totalInstances: 1,
        completedInstances: 0,
        rejectedInstances: 1,
        runningInstances: 0,
        avgCompletionTimeMs: BigInt(2 * 24 * 60 * 60 * 1000),
        avgTasksPerInstance: 3,
        lastInstanceAt: new Date('2024-01-20T11:00:00Z'),
      },
    ],
    skipDuplicates: true,
  });

  console.log(`✅ Initialized metrics\n`);

  // ============================================================================
  // Summary
  // ============================================================================

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Seeding completed successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('📊 Summary:');
  console.log(`  - ${5} Workflow Definitions`);
  console.log(`  - ${2} Workflow Templates`);
  console.log(`  - ${2} Approval Policies`);
  console.log(`  - ${5} Workflow Instances (various states)`);
  console.log(`  - ${12} Approval Tasks`);
  console.log(`  - ${3} Comments`);
  console.log(`  - ${2} Deadlines`);
  console.log(`  - ${18} Tags`);
  console.log(`  - ${3} Audit Logs`);
  console.log(`  - ${3} Workflow Metrics`);
  console.log('\n🎉 You can now explore the application!\n');

  console.log('🚀 Quick Start:');
  console.log('  1. View workflows: http://localhost:3000/workflows');
  console.log('  2. Check instances: http://localhost:3000/instances');
  console.log('  3. See pending tasks for manager: http://localhost:3000/tasks (use manager@company.com)');
  console.log('  4. CLI: npx tsx src/cli.ts list-workflows\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
