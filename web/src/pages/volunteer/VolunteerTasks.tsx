import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import { Truck, MapPin, Clock, CheckCircle } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import api from '../../api/client'
import { clsx } from 'clsx'

const STATUS_STEPS: Record<string, { next: string; label: string; color: string }> = {
  assigned:           { next: 'accepted',         label: 'Accept Task',    color: 'bg-blue-50 text-blue-700' },
  accepted:           { next: 'pickup_in_progress', label: 'Start Pickup',  color: 'bg-orange-50 text-orange-700' },
  pickup_in_progress: { next: 'collected',         label: 'Mark Collected', color: 'bg-cyan-50 text-cyan-700' },
  collected:          { next: 'delivered',          label: 'Mark Delivered', color: 'bg-primary-light text-primary-dark' },
}

const STATUS_COLOR: Record<string, string> = {
  assigned:           'badge-blue',
  accepted:           'badge-blue',
  pickup_in_progress: 'badge-yellow',
  collected:          'bg-cyan-100 text-cyan-700 badge',
  delivered:          'badge-green',
  cancelled:          'badge-gray',
}

export default function VolunteerTasks() {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'active' | 'done' | 'all'>('active')
  const [updating, setUpdating] = useState<number | null>(null)

  const load = () => {
    setLoading(true)
    api.get('/volunteers/tasks')
      .then(r => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (assignmentId: number, status: string) => {
    setUpdating(assignmentId)
    try {
      await api.put(`/volunteers/assignments/${assignmentId}`, { status })
      toast.success(`Status updated to: ${status.replace(/_/g, ' ')}`)
      load()
    } catch {}
    setUpdating(null)
  }

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !['delivered', 'cancelled'].includes(t.status)
    if (filter === 'done') return t.status === 'delivered'
    return true
  })

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-text">My Pickup Tasks</h1>
          <p className="text-gray-500 text-sm">{tasks.length} total assignments</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Active', count: tasks.filter(t => !['delivered','cancelled'].includes(t.status)).length, color: 'text-blue-600' },
            { label: 'Pending Accept', count: tasks.filter(t => t.status === 'assigned').length, color: 'text-orange-600' },
            { label: 'Completed', count: tasks.filter(t => t.status === 'delivered').length, color: 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['active', 'done', 'all'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                filter === f ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No tasks here"
            description={filter === 'active' ? "You'll be assigned pickup tasks when requests are approved." : "No completed deliveries yet."}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((task: any) => {
              const stepInfo = STATUS_STEPS[task.status]
              return (
                <div key={task.id} className={clsx(
                  'card p-5',
                  task.status === 'assigned' && 'ring-2 ring-blue-300'
                )}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className={clsx('badge capitalize', STATUS_COLOR[task.status] || 'badge-gray')}>
                          {task.status?.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-gray-400">
                          Assigned {task.assigned_at && formatDistanceToNow(new Date(task.assigned_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="font-semibold text-text">{task.donation_title || `Task #${task.id}`}</p>
                      {task.pickup_address && (
                        <div className="flex items-start gap-1.5 mt-1.5">
                          <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-500">{task.pickup_address}</p>
                        </div>
                      )}
                      {task.pickup_at && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <Clock className="w-3.5 h-3.5 text-primary" />
                          <p className="text-xs text-gray-400">
                            Picked up: {new Date(task.pickup_at).toLocaleString()}
                          </p>
                        </div>
                      )}
                      {task.delivered_at && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                          <p className="text-xs text-gray-400">
                            Delivered: {new Date(task.delivered_at).toLocaleString()}
                          </p>
                        </div>
                      )}
                      {task.notes && (
                        <p className="text-xs text-gray-400 italic mt-1">Note: {task.notes}</p>
                      )}
                    </div>

                    {stepInfo && (
                      <button
                        onClick={() => updateStatus(task.id, stepInfo.next)}
                        disabled={updating === task.id}
                        className={clsx(
                          'flex-shrink-0 text-sm px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-1.5',
                          stepInfo.color
                        )}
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
    </DashboardLayout>
  )
}
