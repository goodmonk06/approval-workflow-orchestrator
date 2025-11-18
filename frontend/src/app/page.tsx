import Link from 'next/link'

export default function Home() {
  return (
    <div className="container">
      <div className="card">
        <h2>Welcome to Approval Workflow Orchestrator</h2>
        <p style={{ marginBottom: '1rem' }}>
          This system helps you manage approval workflows with serial and parallel approval steps.
        </p>

        <h3>Getting Started</h3>
        <ul style={{ marginLeft: '1.5rem', marginBottom: '1rem' }}>
          <li>
            <Link href="/workflows" style={{ color: '#3498db' }}>
              View Workflows
            </Link>
            {' '}to see defined approval workflows
          </li>
          <li>
            <Link href="/workflows/new" style={{ color: '#3498db' }}>
              Create New Workflow
            </Link>
            {' '}to define a new approval process
          </li>
          <li>
            <Link href="/instances" style={{ color: '#3498db' }}>
              View Instances
            </Link>
            {' '}to see running and completed workflow instances
          </li>
          <li>
            <Link href="/tasks" style={{ color: '#3498db' }}>
              My Tasks
            </Link>
            {' '}to see your pending approval tasks
          </li>
        </ul>

        <h3>Key Features</h3>
        <ul style={{ marginLeft: '1.5rem' }}>
          <li><strong>Serial Steps:</strong> One approver at a time, in sequence</li>
          <li><strong>Parallel Steps:</strong> Multiple approvers simultaneously</li>
          <li><strong>External Integration:</strong> Start workflows via REST API</li>
          <li><strong>Full Audit Trail:</strong> Track all decisions and comments</li>
          <li><strong>Email Notifications:</strong> Alert approvers of new tasks (stub implementation)</li>
        </ul>
      </div>
    </div>
  )
}
