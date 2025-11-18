/**
 * Domain events for the workflow system
 * Events are emitted when significant state changes occur
 */

export interface DomainEvent {
  id: string;
  type: string;
  timestamp: Date;
  data: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export type EventHandler = (event: DomainEvent) => Promise<void> | void;

// ============================================================================
// Event Types
// ============================================================================

export const EVENT_TYPES = {
  // Workflow Definition Events
  WORKFLOW_DEFINITION_CREATED: 'workflow.definition.created',
  WORKFLOW_DEFINITION_UPDATED: 'workflow.definition.updated',
  WORKFLOW_DEFINITION_DELETED: 'workflow.definition.deleted',
  WORKFLOW_DEFINITION_ACTIVATED: 'workflow.definition.activated',
  WORKFLOW_DEFINITION_DEACTIVATED: 'workflow.definition.deactivated',

  // Workflow Instance Events
  WORKFLOW_INSTANCE_STARTED: 'workflow.instance.started',
  WORKFLOW_INSTANCE_COMPLETED: 'workflow.instance.completed',
  WORKFLOW_INSTANCE_REJECTED: 'workflow.instance.rejected',
  WORKFLOW_INSTANCE_CANCELLED: 'workflow.instance.cancelled',
  WORKFLOW_INSTANCE_PAUSED: 'workflow.instance.paused',
  WORKFLOW_INSTANCE_RESUMED: 'workflow.instance.resumed',
  WORKFLOW_INSTANCE_STEP_CHANGED: 'workflow.instance.step_changed',

  // Approval Task Events
  TASK_CREATED: 'task.created',
  TASK_APPROVED: 'task.approved',
  TASK_REJECTED: 'task.rejected',
  TASK_DELEGATED: 'task.delegated',
  TASK_ESCALATED: 'task.escalated',
  TASK_OVERDUE: 'task.overdue',

  // Delegation Events
  DELEGATION_CREATED: 'delegation.created',
  DELEGATION_ACCEPTED: 'delegation.accepted',
  DELEGATION_COMPLETED: 'delegation.completed',
  DELEGATION_CANCELLED: 'delegation.cancelled',

  // Comment Events
  COMMENT_ADDED: 'comment.added',

  // Attachment Events
  ATTACHMENT_UPLOADED: 'attachment.uploaded',
  ATTACHMENT_DELETED: 'attachment.deleted',

  // Deadline Events
  DEADLINE_CREATED: 'deadline.created',
  DEADLINE_APPROACHING: 'deadline.approaching',
  DEADLINE_MISSED: 'deadline.missed',
  DEADLINE_MET: 'deadline.met',

  // Template Events
  TEMPLATE_CREATED: 'template.created',
  TEMPLATE_USED: 'template.used',

  // Policy Events
  POLICY_CREATED: 'policy.created',
  POLICY_APPLIED: 'policy.applied',
  POLICY_UPDATED: 'policy.updated',
  POLICY_DELETED: 'policy.deleted',
} as const;

// ============================================================================
// Event Bus
// ============================================================================

export class EventBus {
  private handlers = new Map<string, EventHandler[]>();
  private wildcardHandlers: EventHandler[] = [];

  /**
   * Register a handler for a specific event type
   */
  on(eventType: string, handler: EventHandler): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  /**
   * Register a handler for all events
   */
  onAll(handler: EventHandler): void {
    this.wildcardHandlers.push(handler);
  }

  /**
   * Remove a handler for a specific event type
   */
  off(eventType: string, handler: EventHandler): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Emit an event to all registered handlers
   */
  async emit(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    const allHandlers = [...handlers, ...this.wildcardHandlers];

    await Promise.all(
      allHandlers.map(async (handler) => {
        try {
          await handler(event);
        } catch (error) {
          console.error(`Error in event handler for ${event.type}:`, error);
        }
      })
    );
  }

  /**
   * Create and emit an event
   */
  async publish(type: string, data: Record<string, unknown>, metadata?: Record<string, unknown>): Promise<void> {
    const event: DomainEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      timestamp: new Date(),
      data,
      metadata,
    };

    await this.emit(event);
  }

  /**
   * Remove all handlers
   */
  clear(): void {
    this.handlers.clear();
    this.wildcardHandlers = [];
  }
}

// Global event bus instance
export const eventBus = new EventBus();

// ============================================================================
// Event Helpers
// ============================================================================

/**
 * Create a typed event publisher
 */
export function createEventPublisher<T extends Record<string, unknown>>(eventType: string) {
  return async (data: T, metadata?: Record<string, unknown>) => {
    await eventBus.publish(eventType, data, metadata);
  };
}

// ============================================================================
// Built-in Event Handlers
// ============================================================================

/**
 * Audit log handler - logs all events
 */
export function createAuditLogHandler(logFn: (event: DomainEvent) => void): EventHandler {
  return (event: DomainEvent) => {
    logFn(event);
  };
}

/**
 * Metrics handler - records metrics for events
 */
export function createMetricsHandler(recordFn: (eventType: string) => void): EventHandler {
  return (event: DomainEvent) => {
    recordFn(event.type);
  };
}

/**
 * Webhook handler - sends events to external webhooks
 */
export function createWebhookHandler(
  sendFn: (event: DomainEvent) => Promise<void>
): EventHandler {
  return async (event: DomainEvent) => {
    await sendFn(event);
  };
}
