/**
 * Email notification service stub
 *
 * In a production system, this would integrate with an email service provider
 * such as SendGrid, AWS SES, or similar.
 */

export interface EmailNotification {
  to: string;
  subject: string;
  body: string;
}

export class EmailNotifier {
  /**
   * Send email notification to approver about new task
   */
  async notifyNewTask(
    approverEmail: string,
    workflowName: string,
    instanceId: string,
    taskId: string
  ): Promise<void> {
    const notification: EmailNotification = {
      to: approverEmail,
      subject: `New Approval Request: ${workflowName}`,
      body: `
You have a new approval request for: ${workflowName}

Instance ID: ${instanceId}
Task ID: ${taskId}

Please review and approve or reject this request.

View in admin: http://localhost:3000/instances/${instanceId}
      `.trim(),
    };

    // Stub: Just log to console
    console.log('[EMAIL STUB] Would send email:', notification);

    // TODO: Integrate with actual email service
    // await emailService.send(notification);
  }

  /**
   * Send notification when task is decided
   */
  async notifyTaskDecision(
    targetEmail: string,
    workflowName: string,
    decision: 'approved' | 'rejected',
    decidedBy: string,
    comment?: string
  ): Promise<void> {
    const notification: EmailNotification = {
      to: targetEmail,
      subject: `Approval ${decision === 'approved' ? 'Approved' : 'Rejected'}: ${workflowName}`,
      body: `
Your approval request for ${workflowName} has been ${decision}.

Decided by: ${decidedBy}
${comment ? `Comment: ${comment}` : ''}
      `.trim(),
    };

    console.log('[EMAIL STUB] Would send email:', notification);
  }

  /**
   * Send notification when workflow is complete
   */
  async notifyWorkflowComplete(
    targetEmail: string,
    workflowName: string,
    instanceId: string,
    finalStatus: 'completed' | 'rejected'
  ): Promise<void> {
    const notification: EmailNotification = {
      to: targetEmail,
      subject: `Workflow ${finalStatus === 'completed' ? 'Completed' : 'Rejected'}: ${workflowName}`,
      body: `
The workflow ${workflowName} has ${finalStatus}.

Instance ID: ${instanceId}
      `.trim(),
    };

    console.log('[EMAIL STUB] Would send email:', notification);
  }
}
