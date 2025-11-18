'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { api, WorkflowDefinition } from '@/lib/api'

export default function WorkflowDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [workflow, setWorkflow] = useState<WorkflowDefinition | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadWorkflow()
  }, [id])

  const loadWorkflow = async () => {
    try {
      setLoading(true)
      const data = await api.getDefinition(id)
      setWorkflow(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this workflow?')) return

    try {
      setDeleting(true)
      await api.deleteDefinition(id)
      router.push('/workflows')
    } catch (err: any) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (loading) return <div className="container"><div className="loading">Loading...</div></div>
  if (error) return <div className="container"><div className="error">Error: {error}</div></div>
  if (!workflow) return <div className="container"><div className="error">Workflow not found</div></div>

  const steps = (workflow.stepsJson as any).steps || []

  return (
    <div className="container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link href="/workflows" style={{ color: '#3498db', textDecoration: 'none' }}>
          ← Back to Workflows
        </Link>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h2>{workflow.name}</h2>
            <div style={{ color: '#7f8c8d', marginBottom: '1rem' }}>
              Key: <code>{workflow.key}</code>
            </div>
            {workflow.description && (
              <p style={{ marginBottom: '1rem' }}>{workflow.description}</p>
            )}
          </div>
          <button
            onClick={handleDelete}
            className="btn btn-danger"
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Workflow Steps</h3>
        <div className="timeline">
          {steps.map((step: any, index: number) => (
            <div key={index} className="timeline-item">
              <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '4px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  Step {index + 1}: {step.type === 'serial' ? 'Serial' : 'Parallel'} Approval
                </div>
                <div>
                  {step.approvers.map((approver: any, approverIndex: number) => (
                    <div key={approverIndex} style={{ marginBottom: '0.25rem' }}>
                      <span style={{ color: '#7f8c8d' }}>
                        {approver.role && `${approver.role}: `}
                      </span>
                      <code>{approver.email}</code>
                    </div>
                  ))}
                </div>
                {step.type === 'parallel' && step.approvers.length > 1 && (
                  <small style={{ color: '#7f8c8d', fontStyle: 'italic', display: 'block', marginTop: '0.5rem' }}>
                    All approvers must approve to proceed
                  </small>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Start New Instance</h3>
        <p style={{ marginBottom: '1rem', color: '#7f8c8d' }}>
          To start a workflow instance, use the API:
        </p>
        <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`POST /instances
{
  "workflowKey": "${workflow.key}",
  "externalRef": {
    "type": "your-type",
    "id": "your-id",
    "data": {}
  }
}`}
        </pre>
        <p style={{ marginTop: '1rem' }}>
          <Link href={`/instances/new?workflow=${workflow.key}`} className="btn btn-primary">
            Start Instance via UI
          </Link>
        </p>
      </div>
    </div>
  )
}
