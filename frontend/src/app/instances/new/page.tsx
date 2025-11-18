'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api, WorkflowDefinition } from '@/lib/api'

export default function NewInstancePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const workflowKeyParam = searchParams.get('workflow')

  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([])
  const [formData, setFormData] = useState({
    workflowKey: workflowKeyParam || '',
    externalRefJson: JSON.stringify({
      type: 'purchase-request',
      id: 'PR-001',
      amount: 5000,
      requestedBy: 'john.doe@company.com'
    }, null, 2)
  })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadWorkflows()
  }, [])

  const loadWorkflows = async () => {
    try {
      const data = await api.getDefinitions()
      setWorkflows(data)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      // Validate JSON
      const externalRef = JSON.parse(formData.externalRefJson)

      const instance = await api.startInstance({
        workflowKey: formData.workflowKey,
        externalRef,
      })

      router.push(`/instances/${instance.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1.5rem' }}>Start New Workflow Instance</h2>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <div className="form-group">
            <label htmlFor="workflowKey">Workflow *</label>
            <select
              id="workflowKey"
              value={formData.workflowKey}
              onChange={(e) => setFormData({ ...formData, workflowKey: e.target.value })}
              required
            >
              <option value="">Select a workflow</option>
              {workflows.map((workflow) => (
                <option key={workflow.id} value={workflow.key}>
                  {workflow.name} ({workflow.key})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="externalRefJson">External Reference JSON *</label>
            <textarea
              id="externalRefJson"
              value={formData.externalRefJson}
              onChange={(e) => setFormData({ ...formData, externalRefJson: e.target.value })}
              required
              style={{ minHeight: '200px' }}
            />
            <small style={{ color: '#7f8c8d' }}>
              Provide context data for this workflow instance in JSON format
            </small>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Starting...' : 'Start Instance'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => router.back()}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
