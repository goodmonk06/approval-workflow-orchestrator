const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface WorkflowDefinition {
  id: string;
  key: string;
  name: string;
  description: string | null;
  stepsJson: any;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowInstance {
  id: string;
  definitionId: string;
  externalRefJson: any;
  status: 'RUNNING' | 'COMPLETED' | 'REJECTED';
  createdAt: string;
  completedAt: string | null;
  definition: WorkflowDefinition;
  tasks: ApprovalTask[];
}

export interface ApprovalTask {
  id: string;
  instanceId: string;
  stepIndex: number;
  assigneeEmail: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  decidedAt: string | null;
  comment: string | null;
  createdAt: string;
}

export const api = {
  // Workflow Definitions
  async getDefinitions(): Promise<WorkflowDefinition[]> {
    const res = await fetch(`${API_URL}/definitions`);
    const data = await res.json();
    return data.definitions;
  },

  async getDefinition(id: string): Promise<WorkflowDefinition> {
    const res = await fetch(`${API_URL}/definitions/${id}`);
    const data = await res.json();
    return data.definition;
  },

  async createDefinition(definition: {
    key: string;
    name: string;
    description?: string;
    stepsJson: any;
  }): Promise<WorkflowDefinition> {
    const res = await fetch(`${API_URL}/definitions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(definition),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create definition');
    return data.definition;
  },

  async updateDefinition(
    id: string,
    updates: {
      name?: string;
      description?: string;
      stepsJson?: any;
    }
  ): Promise<WorkflowDefinition> {
    const res = await fetch(`${API_URL}/definitions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update definition');
    return data.definition;
  },

  async deleteDefinition(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/definitions/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete definition');
    }
  },

  // Workflow Instances
  async getInstances(params?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<WorkflowInstance[]> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.limit) query.set('limit', params.limit.toString());
    if (params?.offset) query.set('offset', params.offset.toString());

    const res = await fetch(`${API_URL}/instances?${query}`);
    const data = await res.json();
    return data.instances;
  },

  async getInstance(id: string): Promise<WorkflowInstance> {
    const res = await fetch(`${API_URL}/instances/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to get instance');
    return data.instance;
  },

  async startInstance(params: {
    workflowKey: string;
    externalRef: any;
  }): Promise<WorkflowInstance> {
    const res = await fetch(`${API_URL}/instances`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to start instance');
    return data.instance;
  },

  // Tasks
  async getTasks(params: {
    email: string;
    status?: string;
  }): Promise<ApprovalTask[]> {
    const query = new URLSearchParams({ email: params.email });
    if (params.status) query.set('status', params.status);

    const res = await fetch(`${API_URL}/tasks?${query}`);
    const data = await res.json();
    return data.tasks;
  },

  async getTask(id: string): Promise<ApprovalTask> {
    const res = await fetch(`${API_URL}/tasks/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to get task');
    return data.task;
  },

  async decideTask(
    id: string,
    decision: 'approved' | 'rejected',
    comment?: string
  ): Promise<ApprovalTask> {
    const res = await fetch(`${API_URL}/tasks/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, comment }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to decide task');
    return data.task;
  },
};
