import { FastifyInstance } from 'fastify';
import { PrismaClient, TaskStatus } from '@prisma/client';
import { WorkflowEngine } from '../services/workflow-engine';

export async function tasksRoutes(
  fastify: FastifyInstance,
  prisma: PrismaClient,
  engine: WorkflowEngine
) {
  // Get tasks for a user
  fastify.get<{
    Querystring: {
      email: string;
      status?: TaskStatus;
    };
  }>('/tasks', async (request, reply) => {
    const { email, status } = request.query;

    if (!email) {
      reply.code(400);
      return { error: 'email query parameter is required' };
    }

    const tasks = await engine.getTasksForUser(email, status);
    return { tasks };
  });

  // Get a specific task
  fastify.get<{ Params: { id: string } }>(
    '/tasks/:id',
    async (request, reply) => {
      const { id } = request.params;
      const task = await prisma.approvalTask.findUnique({
        where: { id },
        include: {
          instance: {
            include: {
              definition: true,
            },
          },
        },
      });

      if (!task) {
        reply.code(404);
        return { error: 'Task not found' };
      }

      return { task };
    }
  );

  // Approve or reject a task
  fastify.post<{
    Params: { id: string };
    Body: {
      decision: 'approved' | 'rejected';
      comment?: string;
    };
  }>('/tasks/:id/decide', async (request, reply) => {
    const { id } = request.params;
    const { decision, comment } = request.body;

    if (!decision || !['approved', 'rejected'].includes(decision)) {
      reply.code(400);
      return { error: 'decision must be "approved" or "rejected"' };
    }

    try {
      await engine.processTaskDecision(id, decision, comment);

      // Return updated task
      const task = await prisma.approvalTask.findUnique({
        where: { id },
        include: {
          instance: {
            include: {
              definition: true,
            },
          },
        },
      });

      return { task };
    } catch (error: any) {
      reply.code(400);
      return { error: error.message };
    }
  });
}
