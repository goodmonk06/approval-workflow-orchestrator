import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { WorkflowEngine } from '../services/workflow-engine';
import { decideTaskSchema, getTasksQuerySchema } from '../lib/validation';
import { handleError, NotFoundError } from '../lib/errors';
import { logger } from '../lib/logger';

export async function tasksRoutes(
  fastify: FastifyInstance,
  prisma: PrismaClient,
  engine: WorkflowEngine
) {
  // Get tasks for a user
  fastify.get<{
    Querystring: {
      email: string;
      status?: string;
    };
  }>('/tasks', async (request, reply) => {
    try {
      const validatedQuery = getTasksQuerySchema.parse(request.query);

      const tasks = await engine.getTasksForUser(validatedQuery.email, validatedQuery.status);

      logger.info({ email: validatedQuery.email, count: tasks.length }, 'Retrieved user tasks');
      return { tasks };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Get a specific task
  fastify.get<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {
    try {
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
        throw new NotFoundError('Approval task', id);
      }

      logger.info({ taskId: id }, 'Retrieved approval task');
      return { task };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Approve or reject a task
  fastify.post<{
    Params: { id: string };
    Body: {
      decision: 'approved' | 'rejected';
      comment?: string;
    };
  }>('/tasks/:id/decide', async (request, reply) => {
    try {
      const { id } = request.params;
      const validatedData = decideTaskSchema.parse(request.body);

      await engine.processTaskDecision(id, validatedData.decision, validatedData.comment);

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

      logger.info(
        { taskId: id, decision: validatedData.decision },
        'Processed task decision'
      );

      return { task };
    } catch (error) {
      handleError(error, reply);
    }
  });
}
