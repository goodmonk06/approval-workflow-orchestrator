import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

export async function definitionsRoutes(
  fastify: FastifyInstance,
  prisma: PrismaClient
) {
  // List all workflow definitions
  fastify.get('/definitions', async (request, reply) => {
    const definitions = await prisma.workflowDefinition.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { definitions };
  });

  // Get a single workflow definition
  fastify.get<{ Params: { id: string } }>(
    '/definitions/:id',
    async (request, reply) => {
      const { id } = request.params;
      const definition = await prisma.workflowDefinition.findUnique({
        where: { id },
      });

      if (!definition) {
        reply.code(404);
        return { error: 'Workflow definition not found' };
      }

      return { definition };
    }
  );

  // Create a new workflow definition
  fastify.post<{
    Body: {
      key: string;
      name: string;
      description?: string;
      stepsJson: any;
    };
  }>('/definitions', async (request, reply) => {
    const { key, name, description, stepsJson } = request.body;

    // Validate stepsJson structure
    if (!stepsJson || !Array.isArray(stepsJson.steps)) {
      reply.code(400);
      return { error: 'Invalid stepsJson: must have a "steps" array' };
    }

    try {
      const definition = await prisma.workflowDefinition.create({
        data: {
          key,
          name,
          description,
          stepsJson,
        },
      });

      reply.code(201);
      return { definition };
    } catch (error: any) {
      if (error.code === 'P2002') {
        reply.code(409);
        return { error: 'Workflow with this key already exists' };
      }
      throw error;
    }
  });

  // Update a workflow definition
  fastify.put<{
    Params: { id: string };
    Body: {
      name?: string;
      description?: string;
      stepsJson?: any;
    };
  }>('/definitions/:id', async (request, reply) => {
    const { id } = request.params;
    const { name, description, stepsJson } = request.body;

    // Validate stepsJson if provided
    if (stepsJson && (!stepsJson.steps || !Array.isArray(stepsJson.steps))) {
      reply.code(400);
      return { error: 'Invalid stepsJson: must have a "steps" array' };
    }

    try {
      const definition = await prisma.workflowDefinition.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(stepsJson && { stepsJson }),
        },
      });

      return { definition };
    } catch (error: any) {
      if (error.code === 'P2025') {
        reply.code(404);
        return { error: 'Workflow definition not found' };
      }
      throw error;
    }
  });

  // Delete a workflow definition
  fastify.delete<{ Params: { id: string } }>(
    '/definitions/:id',
    async (request, reply) => {
      const { id } = request.params;

      try {
        await prisma.workflowDefinition.delete({
          where: { id },
        });

        return { success: true };
      } catch (error: any) {
        if (error.code === 'P2025') {
          reply.code(404);
          return { error: 'Workflow definition not found' };
        }
        throw error;
      }
    }
  );
}
