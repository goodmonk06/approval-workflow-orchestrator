'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { api, WorkflowInstance, ApprovalTask } from '@/lib/api'

export default function InstanceDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [instance, setInstance] = useState<WorkflowInstance | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actioningTaskId, setActioningTaskId] = useState<string | null>(null)

  useEffect(() => {
    loadInstance()
  }, [id])

  const loadInstance = async () => {
    try {
      setLoading(true)
      const data = await api.getInstance(id)
      setInstance(data)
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
      setActioningTaskId(taskId)
      await api.decideTask(taskId, decision, comment || undefined)
      await loadInstance() // Reload to see updated state
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    } finally {
      setActioningTaskId(null)
    }
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'RUNNING': return 'status-running'
      case 'COMPLETED': return 'status-completed'
      case 'REJECTED': return 'status-rejected'
      case 'PENDING': return 'status-pending'
      case 'APPROVED': return 'status-approved'
      default: return 'status-running'
    }
  }

  if (loading) return <div className="container"><div className="loading">Loading...</div></div>
  if (error) return <div className="container"><div className="error">Error: {error}</div></div>
  if (!instance) return <div className="container"><div className="error">Instance not found</div></div>

  const steps = (instance.definition.stepsJson as any).steps || []
  const tasksByStep = instance.tasks.reduce((acc, task) => {
    if (!acc[task.stepIndex]) acc[task.stepIndex] = []
    acc[task.stepIndex].push(task)
    return acc
  }, {} as Record<number, ApprovalTask[]>)

  return (
    <div className="container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link href="/instances" style={{ color: '#3498db', textDecoration: 'none' }}>
          ← Back to Instances
        </Link>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h2>{instance.definition.name}</h2>
            <div style={{ color: '#7f8c8d', marginBottom: '1rem' }}>
              Instance ID: <code>{instance.id}</code>
            </div>
          </div>
          <span className={`status-badge ${getStatusClass(instance.status)}`}>
            {instance.status}
          </span>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Created:</strong> {new Date(instance.createdAt).toLocaleString()}
          </div>
          {instance.completedAt && (
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>Completed:</strong> {new Date(instance.completedAt).toLocaleString()}
            </div>
          )}
          <div>
            <strong>External Reference:</strong>
            <pre style={{ background: '#f5f5f5', padding: '0.5rem', borderRadius: '4px', marginTop: '0.5rem', overflow: 'auto' }}>
              {JSON.stringify(instance.externalRefJson, null, 2)}
            </pre>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Approval Timeline</h3>
        <div className="timeline">
          {steps.map((step: any, stepIndex: number) => {
            const stepTasks = tasksByStep[stepIndex] || []
            const hasStarted = stepTasks.length > 0

            return (
              <div key={stepIndex} className="timeline-item">
                <div style={{ background: hasStarted ? '#f8f9fa' : '#e0e0e0', padding: '1rem', borderRadius: '4px' }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    Step {stepIndex + 1}: {step.type === 'serial' ? 'Serial' : 'Parallel'} Approval
                    {!hasStarted && <span style={{ color: '#7f8c8d', fontWeight: 'normal', marginLeft: '0.5rem' }}>(Not started)</span>}
                  </div>

                  {hasStarted ? (
                    <div>
                      {stepTasks.map((task) => (
                        <div key={task.id} style={{
                          marginBottom: '1rem',
                          padding: '0.75rem',
                          background: 'white',
                          borderRadius: '4px',
                          border: '1px solid #ddd'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                              <div><strong>{task.assigneeEmail}</strong></div>
                              <div style={{ fontSize: '0.875rem', color: '#7f8c8d' }}>
                                Created: {new Date(task.createdAt).toLocaleString()}
                              </div>
                              {task.decidedAt && (
                                <div style={{ fontSize: '0.875rem', color: '#7f8c8d' }}>
                                  Decided: {new Date(task.decidedAt).toLocaleString()}
                                </div>
                              )}
                              {task.comment && (
                                <div style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>
                                  "{task.comment}"
                                </div>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                              <span className={`status-badge ${getStatusClass(task.status)}`}>
                                {task.status}
                              </span>
                              {task.status === 'PENDING' && (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button
                                    onClick={() => handleTaskAction(task.id, 'approved')}
                                    className="btn btn-success"
                                    disabled={actioningTaskId === task.id}
                                    style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleTaskAction(task.id, 'rejected')}
                                    className="btn btn-danger"
                                    disabled={actioningTaskId === task.id}
                                    style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ color: '#7f8c8d' }}>
                      Waiting for previous step(s) to complete
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
