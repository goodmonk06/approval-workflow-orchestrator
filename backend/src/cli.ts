#!/usr/bin/env node

/**
 * Workflow CLI Tool
 *
 * Usage:
 *   npx tsx src/cli.ts <command> [options]
 *
 * Commands:
 *   list-workflows              List all workflow definitions
 *   list-instances [--status]   List workflow instances
 *   list-tasks <email>          List tasks for a user
 *   start-instance <key>        Start a workflow instance
 *   approve-task <taskId>       Approve a task
 *   reject-task <taskId>        Reject a task
 *   analytics <definitionId>    Show analytics for a workflow
 *   seed [--scenario]           Seed database with test data
 */

import { PrismaClient } from '@prisma/client';
import { WorkflowEngine } from './services/workflow-engine';

const prisma = new PrismaClient();
const engine = new WorkflowEngine(prisma);

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  try {
    switch (command) {
      case 'list-workflows':
        await listWorkflows();
        break;

      case 'list-instances':
        await listInstances(args);
        break;

      case 'list-tasks':
        if (!args[1]) {
          console.error('Error: email required');
          console.log('Usage: list-tasks <email>');
          process.exit(1);
        }
        await listTasks(args[1]);
        break;

      case 'start-instance':
        if (!args[1]) {
          console.error('Error: workflow key required');
          console.log('Usage: start-instance <workflowKey>');
          process.exit(1);
        }
        await startInstance(args[1]);
        break;

      case 'approve-task':
        if (!args[1]) {
          console.error('Error: task ID required');
          console.log('Usage: approve-task <taskId>');
          process.exit(1);
        }
        await approveTask(args[1]);
        break;

      case 'reject-task':
        if (!args[1]) {
          console.error('Error: task ID required');
          console.log('Usage: reject-task <taskId>');
          process.exit(1);
        }
        await rejectTask(args[1]);
        break;

      case 'analytics':
        if (!args[1]) {
          console.error('Error: definition ID required');
          console.log('Usage: analytics <definitionId>');
          process.exit(1);
        }
        await showAnalytics(args[1]);
        break;

      case 'seed':
        console.log('Seeding database...');
        console.log('Run: npm run db:seed');
        break;

      default:
        console.error(`Unknown command: ${command}`);
        printHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

function printHelp() {
  console.log(`
Workflow CLI Tool

Usage:
  npx tsx src/cli.ts <command> [options]

Commands:
  list-workflows              List all workflow definitions
  list-instances [--status]   List workflow instances
  list-tasks <email>          List tasks for a user
  start-instance <key>        Start a workflow instance
  approve-task <taskId>       Approve a task
  reject-task <taskId>        Reject a task
  analytics <definitionId>    Show analytics for a workflow
  seed                        Seed database with test data
  help, --help, -h            Show this help message

Examples:
  npx tsx src/cli.ts list-workflows
  npx tsx src/cli.ts list-instances --status RUNNING
  npx tsx src/cli.ts list-tasks manager@company.com
  npx tsx src/cli.ts start-instance purchase-request
  npx tsx src/cli.ts approve-task clx123456789
  npx tsx src/cli.ts analytics def-id-123
  `);
}

async function listWorkflows() {
  const workflows = await prisma.workflowDefinition.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { instances: true },
      },
    },
  });

  console.log(`\nFound ${workflows.length} workflow(s):\n`);

  workflows.forEach((wf) => {
    console.log(`  ${wf.key}`);
    console.log(`    Name: ${wf.name}`);
    console.log(`    ID: ${wf.id}`);
    console.log(`    Instances: ${wf._count.instances}`);
    console.log(`    Active: ${wf.isActive ? 'Yes' : 'No'}`);
    console.log('');
  });
}

async function listInstances(args: string[]) {
  const statusIndex = args.indexOf('--status');
  const status = statusIndex !== -1 ? args[statusIndex + 1] : undefined;

  const instances = await prisma.workflowInstance.findMany({
    where: status ? { status: status as any } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      definition: true,
      _count: {
        select: { tasks: true },
      },
    },
    take: 20,
  });

  console.log(`\nFound ${instances.length} instance(s)${status ? ` with status ${status}` : ''}:\n`);

  instances.forEach((inst) => {
    console.log(`  ${inst.id}`);
    console.log(`    Workflow: ${inst.definition.name}`);
    console.log(`    Status: ${inst.status}`);
    console.log(`    Priority: ${inst.priority}`);
    console.log(`    Tasks: ${inst._count.tasks}`);
    console.log(`    Started: ${inst.createdAt.toISOString()}`);
    console.log('');
  });
}

async function listTasks(email: string) {
  const tasks = await engine.getTasksForUser(email);

  console.log(`\nFound ${tasks.length} task(s) for ${email}:\n`);

  tasks.forEach((task) => {
    console.log(`  ${task.id}`);
    console.log(`    Workflow: ${task.instance.definition.name}`);
    console.log(`    Status: ${task.status}`);
    console.log(`    Step: ${task.stepIndex + 1}`);
    console.log(`    Created: ${task.createdAt.toISOString()}`);
    if (task.dueAt) {
      console.log(`    Due: ${task.dueAt.toISOString()}`);
    }
    console.log('');
  });
}

async function startInstance(workflowKey: string) {
  console.log(`Starting workflow instance: ${workflowKey}\n`);

  const externalRef = {
    type: 'cli-started',
    id: `cli-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };

  const instanceId = await engine.startWorkflow(workflowKey, externalRef);
  const instance = await engine.getInstanceDetails(instanceId);

  console.log('Instance created successfully!');
  console.log(`  ID: ${instance!.id}`);
  console.log(`  Status: ${instance!.status}`);
  console.log(`  Tasks created: ${instance!.tasks.length}`);
  console.log('');
}

async function approveTask(taskId: string) {
  console.log(`Approving task: ${taskId}\n`);

  await engine.processTaskDecision(taskId, 'approved', 'Approved via CLI');

  console.log('Task approved successfully!');
  console.log('');
}

async function rejectTask(taskId: string) {
  console.log(`Rejecting task: ${taskId}\n`);

  await engine.processTaskDecision(taskId, 'rejected', 'Rejected via CLI');

  console.log('Task rejected successfully!');
  console.log('');
}

async function showAnalytics(definitionId: string) {
  const definition = await prisma.workflowDefinition.findUnique({
    where: { id: definitionId },
    include: {
      instances: {
        include: {
          tasks: true,
        },
      },
      metrics: true,
    },
  });

  if (!definition) {
    throw new Error(`Workflow definition not found: ${definitionId}`);
  }

  console.log(`\nAnalytics for: ${definition.name}\n`);

  const totalInstances = definition.instances.length;
  const completedInstances = definition.instances.filter((i) => i.status === 'COMPLETED').length;
  const rejectedInstances = definition.instances.filter((i) => i.status === 'REJECTED').length;
  const runningInstances = definition.instances.filter((i) => i.status === 'RUNNING').length;

  const completedWithDuration = definition.instances
    .filter((i) => i.status === 'COMPLETED' && i.completedAt)
    .map((i) => ({
      instance: i,
      duration: i.completedAt!.getTime() - i.createdAt.getTime(),
    }));

  const avgDuration =
    completedWithDuration.length > 0
      ? completedWithDuration.reduce((sum, item) => sum + item.duration, 0) /
        completedWithDuration.length
      : 0;

  const totalTasks = definition.instances.reduce((sum, i) => sum + i.tasks.length, 0);
  const avgTasksPerInstance = totalInstances > 0 ? totalTasks / totalInstances : 0;

  console.log(`  Total Instances: ${totalInstances}`);
  console.log(`  Completed: ${completedInstances}`);
  console.log(`  Rejected: ${rejectedInstances}`);
  console.log(`  Running: ${runningInstances}`);
  console.log(`  Avg Duration: ${(avgDuration / 1000 / 60).toFixed(2)} minutes`);
  console.log(`  Avg Tasks: ${avgTasksPerInstance.toFixed(2)}`);
  console.log('');

  if (definition.metrics) {
    console.log('  Metrics Table:');
    console.log(`    Updated: ${definition.metrics.updatedAt.toISOString()}`);
    console.log(`    Completion Rate: ${((completedInstances / totalInstances) * 100).toFixed(1)}%`);
  }
}

main();
