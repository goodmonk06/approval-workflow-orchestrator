import { z } from 'zod';

// Workflow Definition Schemas
export const workflowStepSchema = z.object({
  type: z.enum(['serial', 'parallel']),
  approvers: z.array(
    z.object({
      email: z.string().email(),
      role: z.string().optional(),
    })
  ).min(1),
});

export const stepsJsonSchema = z.object({
  steps: z.array(workflowStepSchema).min(1),
});

export const createWorkflowDefinitionSchema = z.object({
  key: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Key must be lowercase alphanumeric with hyphens'),
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  stepsJson: stepsJsonSchema,
});

export const updateWorkflowDefinitionSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  stepsJson: stepsJsonSchema.optional(),
});

// Workflow Instance Schemas
export const startInstanceSchema = z.object({
  workflowKey: z.string().min(1),
  externalRef: z.record(z.any()),
});

export const listInstancesQuerySchema = z.object({
  status: z.enum(['RUNNING', 'COMPLETED', 'REJECTED']).optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});

// Approval Task Schemas
export const decideTaskSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  comment: z.string().max(2000).optional(),
});

export const getTasksQuerySchema = z.object({
  email: z.string().email(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
});

// Types derived from schemas
export type CreateWorkflowDefinitionInput = z.infer<typeof createWorkflowDefinitionSchema>;
export type UpdateWorkflowDefinitionInput = z.infer<typeof updateWorkflowDefinitionSchema>;
export type StartInstanceInput = z.infer<typeof startInstanceSchema>;
export type DecideTaskInput = z.infer<typeof decideTaskSchema>;
export type ListInstancesQuery = z.infer<typeof listInstancesQuerySchema>;
export type GetTasksQuery = z.infer<typeof getTasksQuerySchema>;
