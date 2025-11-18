export interface WorkflowStep {
  type: 'serial' | 'parallel';
  approvers: Array<{
    email: string;
    role?: string;
  }>;
}

export interface WorkflowStepsJson {
  steps: WorkflowStep[];
}
