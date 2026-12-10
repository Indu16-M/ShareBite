import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import toast from 'react-hot-toast'
import { Truck, CheckCircle, Clock } from 'lucide-react'

export default function VolunteerDashboard() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/volunteers/tasks')
      .then(r => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (assignmentId: number, status: string) => {
    try {
      await api.put(`/volunteers/assignments/${assignmentId}`, { status })
      toast.success('Status updated')
      setTasks(t => t.map(task =>
        task.id === assignmentId ? { ...task, status } : task
      ))
    } catch {}
  }

  if (loading) return <DashboardLayout><div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div></DashboardLayout>

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'assigned').length,
    done: tasks.filter(t => t.status === 'delivered').length,
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text">Volunteer Dashboard</h1>
          <p className="text-gray-500">Help deliver food to those in need</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Tasks', value: stats.total, icon: <Truck size={20} />, color: 'text-blue-600' },
            { label: 'Pending', value: stats.pending, icon: <Clock size={20} />, color: 'text-orange-600' },
            { label: 'Completed', value: stats.done, icon: <CheckCircle size={20} />, color: 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className={`flex justify-center mb-2 ${s.color}`}>{s.icon}</div>
              <div className="text-2xl font-bold text-text">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-text mb-4">My Assignments</h2>
          {tasks.length === 0 ? (
            <EmptyState
              title="No assignments yet"
              description="You'll be assigned pickup tasks here when food requests are approved."
            />
          ) : (
            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className="p-4 bg-bg rounded-lg flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text">{task.donation_title || `Task #${task.id}`}</p>
                    <p className="text-sm text-gray-500 mt-0.5 truncate">{task.pickup_address}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Assigned: {task.assigned_at ? new Date(task.assigned_at).toLocaleString() : '—'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <span className={`badge ${task.status === 'delivered' ? 'badge-green' : task.status === 'assigned' ? 'badge-yellow' : 'badge-blue'}`}>
                      {task.status?.replace(/_/g, ' ')}
                    </span>
                    {task.status === 'assigned' && (
                      <button
                        onClick={() => updateStatus(task.id, 'pickup_in_progress')}
                        className="text-xs btn-primary py-1 px-3"
                      >
                        Start Pickup
                      </button>
                    )}
                    {task.status === 'pickup_in_progress' && (
                      <button
                        onClick={() => updateStatus(task.id, 'collected')}
                        className="text-xs btn-primary py-1 px-3"
                      >
                        Mark Collected
                      </button>
                    )}
                    {task.status === 'collected' && (
                      <button
                        onClick={() => updateStatus(task.id, 'delivered')}
                        className="text-xs btn-primary py-1 px-3"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
