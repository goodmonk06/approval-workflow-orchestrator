'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api, WorkflowInstance } from '@/lib/api'

export default function InstancesPage() {
  const [instances, setInstances] = useState<WorkflowInstance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    loadInstances()
  }, [filter])

  const loadInstances = async () => {
    try {
      setLoading(true)
      const data = await api.getInstances({
        status: filter === 'all' ? undefined : filter as any,
      })
      setInstances(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'RUNNING': return 'status-running'
      case 'COMPLETED': return 'status-completed'
      case 'REJECTED': return 'status-rejected'
      default: return 'status-running'
    }
  }

  if (loading) return <div className="container"><div className="loading">Loading...</div></div>
  if (error) return <div className="container"><div className="error">Error: {error}</div></div>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Workflow Instances</h2>
        <Link href="/instances/new" className="btn btn-primary">
          Start New Instance
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <label style={{ marginRight: '1rem' }}>Filter by status:</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
        >
          <option value="all">All</option>
          <option value="RUNNING">Running</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {instances.length === 0 ? (
        <div className="card">
          <p>No workflow instances found.</p>
        </div>
      ) : (
        <ul className="list">
          {instances.map((instance) => (
            <li key={instance.id}>
              <Link href={`/instances/${instance.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="list-item">
                  <div className="list-item-header">
                    <div>
                      <div className="list-item-title">{instance.definition.name}</div>
                      <div className="list-item-meta">
                        Created: {new Date(instance.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <span className={`status-badge ${getStatusClass(instance.status)}`}>
                      {instance.status}
                    </span>
                  </div>
                  {instance.externalRefJson && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                      Reference: {JSON.stringify(instance.externalRefJson)}
                    </div>
                  )}
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                    {instance.tasks.filter(t => t.status === 'PENDING').length} pending task(s)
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
