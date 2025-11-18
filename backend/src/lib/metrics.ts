import { logger } from './logger';

export interface MetricLabels {
  [key: string]: string | number;
}

/**
 * Simple metrics abstraction that can be swapped with actual metrics providers
 * (Prometheus, DataDog, CloudWatch, etc.)
 */
export class Metrics {
  /**
   * Record a counter metric
   */
  static counter(name: string, value: number = 1, labels?: MetricLabels): void {
    logger.debug({ metric: name, value, labels, type: 'counter' }, 'Metric recorded');
    // TODO: Integrate with actual metrics provider
  }

  /**
   * Record a gauge metric (point-in-time value)
   */
  static gauge(name: string, value: number, labels?: MetricLabels): void {
    logger.debug({ metric: name, value, labels, type: 'gauge' }, 'Metric recorded');
    // TODO: Integrate with actual metrics provider
  }

  /**
   * Record a histogram metric (distribution)
   */
  static histogram(name: string, value: number, labels?: MetricLabels): void {
    logger.debug({ metric: name, value, labels, type: 'histogram' }, 'Metric recorded');
    // TODO: Integrate with actual metrics provider
  }

  /**
   * Time a function execution and record as histogram
   */
  static async time<T>(
    name: string,
    fn: () => Promise<T>,
    labels?: MetricLabels
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.histogram(name, duration, labels);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.histogram(name, duration, { ...labels, error: 'true' });
      throw error;
    }
  }
}

// Common metric names
export const METRICS = {
  WORKFLOW_CREATED: 'workflow.definition.created',
  INSTANCE_STARTED: 'workflow.instance.started',
  INSTANCE_COMPLETED: 'workflow.instance.completed',
  INSTANCE_REJECTED: 'workflow.instance.rejected',
  TASK_CREATED: 'workflow.task.created',
  TASK_APPROVED: 'workflow.task.approved',
  TASK_REJECTED: 'workflow.task.rejected',
  API_REQUEST: 'api.request',
  API_ERROR: 'api.error',
} as const;
