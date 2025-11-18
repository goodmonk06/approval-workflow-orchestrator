/**
 * Adapter interfaces for extensibility
 * These allow the workflow system to integrate with external systems
 */

// ============================================================================
// Notification Adapter
// ============================================================================

export interface NotificationMessage {
  to: string;
  subject: string;
  body: string;
  templateId?: string;
  templateData?: Record<string, unknown>;
  priority?: 'low' | 'normal' | 'high';
}

export interface INotificationAdapter {
  sendEmail(message: NotificationMessage): Promise<void>;
  sendSMS(to: string, message: string): Promise<void>;
  sendSlack(channel: string, message: string): Promise<void>;
  sendWebPush(userId: string, notification: { title: string; body: string }): Promise<void>;
}

// ============================================================================
// Storage Adapter
// ============================================================================

export interface StorageUploadOptions {
  filename: string;
  mimeType: string;
  buffer: Buffer;
  metadata?: Record<string, string>;
}

export interface StorageDownloadResult {
  buffer: Buffer;
  mimeType: string;
  size: number;
}

export interface IStorageAdapter {
  upload(options: StorageUploadOptions): Promise<string>; // Returns storage key
  download(key: string): Promise<StorageDownloadResult>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, expiresInSeconds: number): Promise<string>;
}

// ============================================================================
// Identity Adapter
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  metadata?: Record<string, unknown>;
}

export interface IIdentityAdapter {
  getUserByEmail(email: string): Promise<User | null>;
  getUserById(id: string): Promise<User | null>;
  getUsersByRole(role: string): Promise<User[]>;
  validateToken(token: string): Promise<User | null>;
}

// ============================================================================
// Metrics Adapter
// ============================================================================

export interface MetricPoint {
  name: string;
  value: number;
  labels?: Record<string, string | number>;
  timestamp?: Date;
}

export interface IMetricsAdapter {
  recordCounter(metric: MetricPoint): Promise<void>;
  recordGauge(metric: MetricPoint): Promise<void>;
  recordHistogram(metric: MetricPoint): Promise<void>;
  flush(): Promise<void>; // Flush buffered metrics
}

// ============================================================================
// Webhook Adapter
// ============================================================================

export interface WebhookPayload {
  event: string;
  data: Record<string, unknown>;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface WebhookConfig {
  url: string;
  secret?: string;
  headers?: Record<string, string>;
  retryPolicy?: {
    maxRetries: number;
    backoffMs: number;
  };
}

export interface IWebhookAdapter {
  send(config: WebhookConfig, payload: WebhookPayload): Promise<void>;
  registerWebhook(event: string, config: WebhookConfig): Promise<string>; // Returns webhook ID
  unregisterWebhook(webhookId: string): Promise<void>;
}

// ============================================================================
// Stub Implementations
// ============================================================================

export class InMemoryNotificationAdapter implements INotificationAdapter {
  private readonly messages: NotificationMessage[] = [];

  async sendEmail(message: NotificationMessage): Promise<void> {
    console.log('[NOTIFICATION] Email:', message);
    this.messages.push(message);
  }

  async sendSMS(to: string, message: string): Promise<void> {
    console.log('[NOTIFICATION] SMS to', to, ':', message);
  }

  async sendSlack(channel: string, message: string): Promise<void> {
    console.log('[NOTIFICATION] Slack to', channel, ':', message);
  }

  async sendWebPush(userId: string, notification: { title: string; body: string }): Promise<void> {
    console.log('[NOTIFICATION] WebPush to', userId, ':', notification);
  }

  getMessages(): NotificationMessage[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages.length = 0;
  }
}

export class InMemoryStorageAdapter implements IStorageAdapter {
  private readonly storage = new Map<string, { buffer: Buffer; mimeType: string; size: number }>();

  async upload(options: StorageUploadOptions): Promise<string> {
    const key = `${Date.now()}-${options.filename}`;
    this.storage.set(key, {
      buffer: options.buffer,
      mimeType: options.mimeType,
      size: options.buffer.length,
    });
    console.log('[STORAGE] Uploaded:', key);
    return key;
  }

  async download(key: string): Promise<StorageDownloadResult> {
    const file = this.storage.get(key);
    if (!file) {
      throw new Error(`File not found: ${key}`);
    }
    return file;
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key);
    console.log('[STORAGE] Deleted:', key);
  }

  async getSignedUrl(key: string, expiresInSeconds: number): Promise<string> {
    return `http://localhost:3001/storage/${key}?expires=${expiresInSeconds}`;
  }
}

export class InMemoryIdentityAdapter implements IIdentityAdapter {
  private readonly users = new Map<string, User>();

  constructor() {
    // Seed with some demo users
    this.seedDemoUsers();
  }

  private seedDemoUsers(): void {
    const demoUsers: User[] = [
      {
        id: 'user-1',
        email: 'manager@company.com',
        name: 'Alice Manager',
        roles: ['manager', 'approver'],
      },
      {
        id: 'user-2',
        email: 'finance@company.com',
        name: 'Bob Finance',
        roles: ['finance', 'approver'],
      },
      {
        id: 'user-3',
        email: 'ceo@company.com',
        name: 'Carol CEO',
        roles: ['ceo', 'executive', 'approver'],
      },
      {
        id: 'user-4',
        email: 'hr@company.com',
        name: 'David HR',
        roles: ['hr', 'approver'],
      },
      {
        id: 'user-5',
        email: 'legal@company.com',
        name: 'Eve Legal',
        roles: ['legal', 'approver'],
      },
    ];

    demoUsers.forEach((user) => {
      this.users.set(user.email, user);
      this.users.set(user.id, user);
    });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.users.get(email) || null;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values())
      .filter((user) => user.roles.includes(role))
      .filter((user, index, self) => self.findIndex((u) => u.id === user.id) === index);
  }

  async validateToken(token: string): Promise<User | null> {
    // Stub: just return first user for any valid-looking token
    if (token && token.length > 10) {
      return Array.from(this.users.values())[0] || null;
    }
    return null;
  }
}

export class ConsoleMetricsAdapter implements IMetricsAdapter {
  async recordCounter(metric: MetricPoint): Promise<void> {
    console.log('[METRICS] Counter:', metric);
  }

  async recordGauge(metric: MetricPoint): Promise<void> {
    console.log('[METRICS] Gauge:', metric);
  }

  async recordHistogram(metric: MetricPoint): Promise<void> {
    console.log('[METRICS] Histogram:', metric);
  }

  async flush(): Promise<void> {
    console.log('[METRICS] Flushed');
  }
}

export class InMemoryWebhookAdapter implements IWebhookAdapter {
  private readonly webhooks = new Map<string, { event: string; config: WebhookConfig }>();
  private readonly payloads: WebhookPayload[] = [];

  async send(config: WebhookConfig, payload: WebhookPayload): Promise<void> {
    console.log('[WEBHOOK] Send to', config.url, ':', payload);
    this.payloads.push(payload);
  }

  async registerWebhook(event: string, config: WebhookConfig): Promise<string> {
    const id = `webhook-${Date.now()}`;
    this.webhooks.set(id, { event, config });
    console.log('[WEBHOOK] Registered:', id, 'for event:', event);
    return id;
  }

  async unregisterWebhook(webhookId: string): Promise<void> {
    this.webhooks.delete(webhookId);
    console.log('[WEBHOOK] Unregistered:', webhookId);
  }

  getPayloads(): WebhookPayload[] {
    return [...this.payloads];
  }
}
