'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'

export default function NewWorkflowPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    key: '',
    name: '',
    description: '',
    stepsJson: JSON.stringify({
      steps: [
        {
          type: 'serial',
          approvers: [
            { email: 'approver1@company.com', role: 'Manager' }
          ]
        }
      ]
    }, null, 2)
  })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      // Validate JSON
      const stepsJson = JSON.parse(formData.stepsJson)

      await api.createDefinition({
        key: formData.key,
        name: formData.name,
        description: formData.description || undefined,
        stepsJson,
      })

      router.push('/workflows')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1.5rem' }}>Create New Workflow</h2>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <div className="form-group">
            <label htmlFor="key">Workflow Key *</label>
            <input
              type="text"
              id="key"
              value={formData.key}
              onChange={(e) => setFormData({ ...formData, key: e.target.value })}
              placeholder="purchase-request"
              required
            />
            <small style={{ color: '#7f8c8d' }}>
              Unique identifier for this workflow (e.g., purchase-request)
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="name">Workflow Name *</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Purchase Request Approval"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <input
              type="text"
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Two-step approval for purchase requests"
            />
          </div>

          <div className="form-group">
            <label htmlFor="stepsJson">Steps JSON *</label>
            <textarea
              id="stepsJson"
              value={formData.stepsJson}
              onChange={(e) => setFormData({ ...formData, stepsJson: e.target.value })}
              required
              style={{ minHeight: '300px' }}
            />
            <small style={{ color: '#7f8c8d' }}>
              Define workflow steps in JSON format. Use "serial" for sequential approvals or "parallel" for simultaneous approvals.
            </small>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Workflow'}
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

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3>Example JSON Format</h3>
        <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`{
  "steps": [
    {
      "type": "serial",
      "approvers": [
        { "email": "manager@company.com", "role": "Manager" }
      ]
    },
    {
      "type": "parallel",
      "approvers": [
        { "email": "legal@company.com", "role": "Legal" },
        { "email": "finance@company.com", "role": "Finance" }
      ]
    },
    {
      "type": "serial",
      "approvers": [
        { "email": "ceo@company.com", "role": "CEO" }
      ]
    }
  ]
}`}
        </pre>
      </div>
    </div>
  )
}
