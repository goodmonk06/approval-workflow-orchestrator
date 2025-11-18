import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create "Purchase Request" workflow definition
  const purchaseRequestWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'purchase-request' },
    update: {},
    create: {
      key: 'purchase-request',
      name: 'Purchase Request Approval',
      description: 'Two-step approval workflow for purchase requests',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [
              {
                email: 'manager@company.com',
                role: 'Manager',
              },
            ],
          },
          {
            type: 'serial',
            approvers: [
              {
                email: 'finance@company.com',
                role: 'Finance Director',
              },
            ],
          },
        ],
      },
    },
  });

  console.log('Created workflow definition:', purchaseRequestWorkflow.key);

  // Create "Expense Report" workflow with parallel approvals
  const expenseReportWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'expense-report' },
    update: {},
    create: {
      key: 'expense-report',
      name: 'Expense Report Approval',
      description: 'Parallel approval workflow for expense reports',
      stepsJson: {
        steps: [
          {
            type: 'parallel',
            approvers: [
              {
                email: 'manager@company.com',
                role: 'Direct Manager',
              },
              {
                email: 'hr@company.com',
                role: 'HR Representative',
              },
            ],
          },
          {
            type: 'serial',
            approvers: [
              {
                email: 'cfo@company.com',
                role: 'CFO',
              },
            ],
          },
        ],
      },
    },
  });

  console.log('Created workflow definition:', expenseReportWorkflow.key);

  // Create "Contract Approval" workflow with mixed serial/parallel steps
  const contractApprovalWorkflow = await prisma.workflowDefinition.upsert({
    where: { key: 'contract-approval' },
    update: {},
    create: {
      key: 'contract-approval',
      name: 'Contract Approval',
      description: 'Multi-step contract approval with parallel legal and finance review',
      stepsJson: {
        steps: [
          {
            type: 'serial',
            approvers: [
              {
                email: 'department-head@company.com',
                role: 'Department Head',
              },
            ],
          },
          {
            type: 'parallel',
            approvers: [
              {
                email: 'legal@company.com',
                role: 'Legal Counsel',
              },
              {
                email: 'finance@company.com',
                role: 'Finance Director',
              },
            ],
          },
          {
            type: 'serial',
            approvers: [
              {
                email: 'ceo@company.com',
                role: 'CEO',
              },
            ],
          },
        ],
      },
    },
  });

  console.log('Created workflow definition:', contractApprovalWorkflow.key);

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
