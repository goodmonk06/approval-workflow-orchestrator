'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'

interface TaskWithInstance {
  id: string;
  instanceId: string;
  stepIndex: number;
  assigneeEmail: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  decidedAt: string | null;
  comment: string | null;
  createdAt: string;
  instance: {
    id: string;
    status: string;
    externalRefJson: any;
    definition: {
      name: string;
      key: string;
    };
  };
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithInstance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('manager@company.com')
  const [statusFilter, setStatusFilter] = useState<string>('PENDING')

  useEffect(() => {
    if (email) {
      loadTasks()
    }
  }, [email, statusFilter])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const data = await api.getTasks({
        email,
        status: statusFilter || undefined,
      })
      setTasks(data as any)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleTaskAction = async (taskId: string, decision: 'approved' | 'rejected') => {
    const comment = prompt(`Please enter a comment for this ${decision} (optional):`)
    if (comment === null) return // User cancelled

    try {
      await api.decideTask(taskId, decision, comment || undefined)
      await loadTasks() // Reload tasks
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING': return 'status-pending'
      case 'APPROVED': return 'status-approved'
      case 'REJECTED': return 'status-rejected'
      default: return 'status-pending'
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1.5rem' }}>My Approval Tasks</h2>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label htmlFor="email">Your Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@company.com"
          />
          <small style={{ color: '#7f8c8d' }}>
            Enter your email to see tasks assigned to you
          </small>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="status">Filter by status:</label>
          <select
            id="status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : error ? (
        <div className="error">Error: {error}</div>
      ) : tasks.length === 0 ? (
        <div className="card">
          <p>No tasks found for this email address.</p>
        </div>
      ) : (
        <ul className="list">
          {tasks.map((task) => (
            <li key={task.id}>
              <div className="list-item">
                <div className="list-item-header">
                  <div>
                    <div className="list-item-title">
                      {task.instance.definition.name}
                    </div>
                    <div className="list-item-meta">
                      Step {task.stepIndex + 1} • Created: {new Date(task.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className={`status-badge ${getStatusClass(task.status)}`}>
                    {task.status}
                  </span>
                </div>

                {task.instance.externalRefJson && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                    Reference: {JSON.stringify(task.instance.externalRefJson)}
                  </div>
                )}

                {task.comment && (
                  <div style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>
                    Comment: "{task.comment}"
                  </div>
                )}

                {task.decidedAt && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                    Decided: {new Date(task.decidedAt).toLocaleString()}
                  </div>
                )}

                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    href={`/instances/${task.instanceId}`}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                  >
                    View Instance
                  </Link>

                  {task.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleTaskAction(task.id, 'approved')}
                        className="btn btn-success"
                        style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleTaskAction(task.id, 'rejected')}
                        className="btn btn-danger"
                        style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
