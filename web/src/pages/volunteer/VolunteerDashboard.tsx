import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Truck, CheckCircle, Clock, MapPin, Package } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import { clsx } from 'clsx'

const STATUS_STEPS: Record<string, { next: string; label: string }> = {
  assigned:           { next: 'accepted',          label: 'Accept Task' },
  accepted:           { next: 'pickup_in_progress', label: 'Start Pickup' },
  pickup_in_progress: { next: 'collected',          label: 'Mark Collected' },
  collected:          { next: 'delivered',           label: 'Mark Delivered' },
}

const STATUS_BADGE: Record<string, string> = {
  assigned:           'badge-yellow',
  accepted:           'badge-blue',
  pickup_in_progress: 'bg-orange-100 text-orange-700 badge',
  collected:          'bg-cyan-100 text-cyan-700 badge',
  delivered:          'badge-green',
  cancelled:          'badge-gray',
}

export default function VolunteerDashboard() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<number | null>(null)
  const [filter, setFilter] = useState<'active' | 'done' | 'all'>('active')

  const loadTasks = () => {
    setLoading(true)
    api.get('/volunteers/tasks')
      .then(r => setTasks(Array.isArray(r.data) ? r.data : []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadTasks() }, [])

  const updateStatus = async (assignmentId: number, status: string) => {
    setUpdating(assignmentId)
    try {
      await api.put(`/volunteers/assignments/${assignmentId}`, { status })
      toast.success(`Status updated: ${status.replace(/_/g, ' ')}`)
      loadTasks()
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  const stats = {
    total:     tasks.length,
    pending:   tasks.filter(t => ['assigned', 'accepted'].includes(t.status)).length,
    inProgress:tasks.filter(t => ['pickup_in_progress', 'collected'].includes(t.status)).length,
    done:      tasks.filter(t => t.status === 'delivered').length,
  }

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !['delivered', 'cancelled'].includes(t.status)
    if (filter === 'done')   return t.status === 'delivered'
    return true
  })

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-text">Volunteer Dashboard</h1>
          <p className="text-gray-500">Hello {user?.profile?.full_name || user?.email} 👋 — Help deliver food to those in need</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Tasks',   value: stats.total,      icon: <Package size={20} />,   color: 'text-blue-600 bg-blue-50' },
            { label: 'Pending',       value: stats.pending,    icon: <Clock size={20} />,     color: 'text-yellow-600 bg-yellow-50' },
            { label: 'In Progress',   value: stats.inProgress, icon: <Truck size={20} />,     color: 'text-orange-600 bg-orange-50' },
            { label: 'Completed',     value: stats.done,       icon: <CheckCircle size={20}/>,color: 'text-green-600 bg-green-50' },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${s.color}`}>
                {s.icon}
              </div>
              <div className="text-2xl font-bold text-text">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* How volunteer tasks work */}
        {tasks.length === 0 && (
          <div className="card p-5 bg-primary-light border border-primary/20">
            <h3 className="font-semibold text-primary mb-2">How You Get Tasks</h3>
            <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
              <li>An admin or NGO approves a food request</li>
              <li>They assign you as the pickup volunteer</li>
              <li>You'll see the task here — accept it and pick up the food</li>
              <li>Deliver it to the recipient and mark it delivered</li>
            </ol>
          </div>
        )}

        {/* Tasks */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-text">My Pickup Assignments</h2>
            <div className="flex gap-2">
              {(['active', 'done', 'all'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={clsx('px-3 py-1 rounded-full text-xs font-medium transition-all capitalize',
                    filter === f ? 'bg-primary text-white' : 'bg-bg text-gray-600 hover:bg-primary-light'
                  )}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title={filter === 'active' ? 'No active tasks' : filter === 'done' ? 'No completed tasks' : 'No tasks assigned yet'}
              description="When a food request is approved and you are assigned, it will appear here."
            />
          ) : (
            <div className="space-y-4">
              {filtered.map(task => {
                const stepInfo = STATUS_STEPS[task.status]
                return (
                  <div key={task.id} className={clsx(
                    'p-4 rounded-xl border transition-all',
                    task.status === 'assigned' ? 'bg-yellow-50 border-yellow-200' :
                    task.status === 'pickup_in_progress' ? 'bg-orange-50 border-orange-200' :
                    task.status === 'delivered' ? 'bg-green-50 border-green-200' :
                    'bg-bg border-gray-200'
                  )}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Status + time */}
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={clsx('badge capitalize', STATUS_BADGE[task.status] || 'badge-gray')}>
                            {task.status?.replace(/_/g, ' ')}
                          </span>
                          {task.assigned_at && (
                            <span className="text-xs text-gray-400">
                              {formatDistanceToNow(new Date(task.assigned_at), { addSuffix: true })}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <p className="font-semibold text-text">
                          {task.donation_title || `Pickup Task #${task.id}`}
                        </p>

                        {/* Address */}
                        {task.pickup_address && (
                          <div className="flex items-start gap-1.5 mt-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-500">{task.pickup_address}</p>
                          </div>
                        )}

                        {/* Timestamps */}
                        {task.pickup_at && (
                          <p className="text-xs text-gray-400 mt-1">
                            📦 Collected: {new Date(task.pickup_at).toLocaleString()}
                          </p>
                        )}
                        {task.delivered_at && (
                          <p className="text-xs text-green-600 mt-1 font-medium">
                            ✅ Delivered: {new Date(task.delivered_at).toLocaleString()}
                          </p>
                        )}
                        {task.notes && (
                          <p className="text-xs text-gray-400 italic mt-1">Note: {task.notes}</p>
                        )}
                      </div>

                      {/* Action button */}
                      {stepInfo && (
                        <button
                          onClick={() => updateStatus(task.id, stepInfo.next)}
                          disabled={updating === task.id}
                          className="btn-primary text-sm py-2 px-4 flex-shrink-0 flex items-center gap-1.5"
                        >
                          {updating === task.id
                            ? <LoadingSpinner size="sm" />
                            : <><Truck className="w-4 h-4" /> {stepInfo.label}</>
                          }
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Profile link */}
        <div className="card p-4 flex items-center justify-between">
          <div>
            <p className="font-medium text-text">Your Volunteer Profile</p>
            <p className="text-sm text-gray-500">Update your skills, availability and location</p>
          </div>
          <Link to="/profile" className="btn-outline text-sm">Edit Profile</Link>
        </div>

      </div>
    </DashboardLayout>
  )
}
