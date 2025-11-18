import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import {
  createWorkflowDefinitionSchema,
  updateWorkflowDefinitionSchema,
} from '../lib/validation';
import { handleError, NotFoundError } from '../lib/errors';
import { logger } from '../lib/logger';
import { Metrics, METRICS } from '../lib/metrics';

export async function definitionsRoutes(fastify: FastifyInstance, prisma: PrismaClient) {
  // List all workflow definitions
  fastify.get('/definitions', async (request, reply) => {
    try {
      const definitions = await prisma.workflowDefinition.findMany({
        orderBy: { createdAt: 'desc' },
      });

      logger.info({ count: definitions.length }, 'Listed workflow definitions');
      return { definitions };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Get a single workflow definition
  fastify.get<{ Params: { id: string } }>('/definitions/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const definition = await prisma.workflowDefinition.findUnique({
        where: { id },
        include: {
          _count: {
            select: { instances: true },
          },
        },
      });

      if (!definition) {
        throw new NotFoundError('Workflow definition', id);
      }

      logger.info({ definitionId: id }, 'Retrieved workflow definition');
      return { definition };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Create a new workflow definition
  fastify.post<{
    Body: {
      key: string;
      name: string;
      description?: string;
      stepsJson: unknown;
    };
  }>('/definitions', async (request, reply) => {
    try {
      const validatedData = createWorkflowDefinitionSchema.parse(request.body);

      const definition = await prisma.workflowDefinition.create({
        data: validatedData,
      });

      Metrics.counter(METRICS.WORKFLOW_CREATED, 1, { key: definition.key });
      logger.info({ definitionId: definition.id, key: definition.key }, 'Created workflow definition');

      reply.code(201);
      return { definition };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Update a workflow definition
  fastify.put<{
    Params: { id: string };
    Body: {
      name?: string;
      description?: string;
      stepsJson?: unknown;
    };
  }>('/definitions/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const validatedData = updateWorkflowDefinitionSchema.parse(request.body);

      const definition = await prisma.workflowDefinition.update({
        where: { id },
        data: validatedData,
      });

      logger.info({ definitionId: id }, 'Updated workflow definition');
      return { definition };
    } catch (error) {
      handleError(error, reply);
    }
  });

  // Delete a workflow definition
  fastify.delete<{ Params: { id: string } }>('/definitions/:id', async (request, reply) => {
    try {
      const { id } = request.params;

      await prisma.workflowDefinition.delete({
        where: { id },
      });

      logger.info({ definitionId: id }, 'Deleted workflow definition');
      return { success: true };
    } catch (error) {
      handleError(error, reply);
    }
  });
}
