'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api, WorkflowDefinition } from '@/lib/api'

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadWorkflows()
  }, [])

  const loadWorkflows = async () => {
    try {
      setLoading(true)
      const data = await api.getDefinitions()
      setWorkflows(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container"><div className="loading">Loading...</div></div>
  if (error) return <div className="container"><div className="error">Error: {error}</div></div>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Workflow Definitions</h2>
        <Link href="/workflows/new" className="btn btn-primary">
          Create New Workflow
        </Link>
      </div>

      {workflows.length === 0 ? (
        <div className="card">
          <p>No workflow definitions yet. Create your first workflow to get started.</p>
        </div>
      ) : (
        <ul className="list">
          {workflows.map((workflow) => (
            <li key={workflow.id}>
              <Link href={`/workflows/${workflow.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="list-item">
                  <div className="list-item-header">
                    <div>
                      <div className="list-item-title">{workflow.name}</div>
                      <div className="list-item-meta">Key: {workflow.key}</div>
                    </div>
                  </div>
                  {workflow.description && (
                    <p style={{ marginTop: '0.5rem', color: '#7f8c8d' }}>{workflow.description}</p>
                  )}
                  <div style={{ marginTop: '0.5rem', color: '#7f8c8d', fontSize: '0.875rem' }}>
                    {(workflow.stepsJson as any).steps.length} step(s)
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
