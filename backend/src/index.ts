import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';
import { WorkflowEngine } from './services/workflow-engine';
import { definitionsRoutes } from './routes/definitions';
import { instancesRoutes } from './routes/instances';
import { tasksRoutes } from './routes/tasks';

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

async function start() {
  const fastify = Fastify({
    logger: true,
  });

  // Initialize Prisma
  const prisma = new PrismaClient();

  // Initialize workflow engine
  const engine = new WorkflowEngine(prisma);

  // Register CORS
  await fastify.register(cors, {
    origin: true, // Allow all origins in development
  });

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register routes
  await fastify.register(async (instance) => {
    await definitionsRoutes(instance, prisma);
  });

  await fastify.register(async (instance) => {
    await instancesRoutes(instance, prisma, engine);
  });

  await fastify.register(async (instance) => {
    await tasksRoutes(instance, prisma, engine);
  });

  // Start server
  try {
    await fastify.listen({ port: PORT, host: HOST });
    console.log(`Server listening on http://${HOST}:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async () => {
    console.log('Shutting down...');
    await fastify.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start();
