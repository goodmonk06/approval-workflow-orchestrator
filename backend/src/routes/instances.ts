import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { WorkflowEngine } from '../services/workflow-engine';
import { startInstanceSchema, listInstancesQuerySchema } from '../lib/validation';
import { handleError, NotFoundError } from '../lib/errors';
import { logger } from '../lib/logger';

export async function instancesRoutes(
  fastify: FastifyInstance,
  prisma: PrismaClient,
  engine: WorkflowEngine
) {
  // Start a new workflow instance
  fastify.post<{
    Body: {
      workflowKey: string;
      externalRef: Record<string, unknown>;
    };
  }>('/instances', async (request, reply) => {
    try {
      const validatedData = startInstanceSchema.parse(request.body);

      const instanceId = await engine.startWorkflow(
        validatedData.workflowKey,
        validatedData.externalRef
      );
      const instance = await engine.getInstanceDetails(instanceId);

      logger.info(
        { instanceId, workflowKey: validatedData.workflowKey },
        'Started workflow instance'
      );

      reply.code(201);
      return { instance };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // List workflow instances
  fastify.get<{
    Querystring: {
      status?: string;
      limit?: number;
      offset?: number;
    };
  }>('/instances', async (request, reply) => {
    try {
      const validatedQuery = listInstancesQuerySchema.parse(request.query);

      const instances = await engine.listInstances({
        status: validatedQuery.status,
        limit: validatedQuery.limit,
        offset: validatedQuery.offset,
      });

      logger.info({ count: instances.length }, 'Listed workflow instances');
      return { instances };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Get a specific workflow instance with full details
  fastify.get<{ Params: { id: string } }>('/instances/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const instance = await engine.getInstanceDetails(id);

      if (!instance) {
        throw new NotFoundError('Workflow instance', id);
      }

      logger.info({ instanceId: id }, 'Retrieved workflow instance');
      return { instance };
    } catch (error) {
      handleError(error, reply);
    }
  });
}
