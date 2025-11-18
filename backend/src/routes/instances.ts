import { FastifyInstance } from 'fastify';
import { PrismaClient, WorkflowStatus } from '@prisma/client';
import { WorkflowEngine } from '../services/workflow-engine';

export async function instancesRoutes(
  fastify: FastifyInstance,
  prisma: PrismaClient,
  engine: WorkflowEngine
) {
  // Start a new workflow instance
  fastify.post<{
    Body: {
      workflowKey: string;
      externalRef: Record<string, any>;
    };
  }>('/instances', async (request, reply) => {
    const { workflowKey, externalRef } = request.body;

    if (!workflowKey || !externalRef) {
      reply.code(400);
      return { error: 'workflowKey and externalRef are required' };
    }

    try {
      const instanceId = await engine.startWorkflow(workflowKey, externalRef);
      const instance = await engine.getInstanceDetails(instanceId);

      reply.code(201);
      return { instance };
    } catch (error: any) {
      reply.code(400);
      return { error: error.message };
    }
  });

  // List workflow instances
  fastify.get<{
    Querystring: {
      status?: WorkflowStatus;
      limit?: number;
      offset?: number;
    };
  }>('/instances', async (request, reply) => {
    const { status, limit, offset } = request.query;

    const instances = await engine.listInstances({
      status,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });

    return { instances };
  });

  // Get a specific workflow instance with full details
  fastify.get<{ Params: { id: string } }>(
    '/instances/:id',
    async (request, reply) => {
      const { id } = request.params;
      const instance = await engine.getInstanceDetails(id);

      if (!instance) {
        reply.code(404);
        return { error: 'Workflow instance not found' };
      }

      return { instance };
    }
  );
}
