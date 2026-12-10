import { useState, useEffect } from 'react'
import { Bell, Check, CheckCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import DashboardLayout from '../components/layout/DashboardLayout'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import { notificationsApi } from '../api/notifications'
import { clsx } from 'clsx'
import type { Notification } from '../types'

const TYPE_COLORS: Record<string, string> = {
  success: 'bg-green-50 border-l-4 border-green-500',
  warning: 'bg-yellow-50 border-l-4 border-yellow-500',
  error: 'bg-red-50 border-l-4 border-red-500',
  info: 'bg-blue-50 border-l-4 border-blue-500',
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = () => {
    notificationsApi.getAll().then(r => {
      setNotifications(r.data.items)
      setUnreadCount(r.data.unread_count)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const markRead = async (id: number) => {
    await notificationsApi.markRead(id)
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, is_read: true } : n))
    setUnreadCount(c => Math.max(0, c - 1))
  }

  const markAll = async () => {
    await notificationsApi.markAllRead()
    setNotifications(ns => ns.map(n => ({ ...n, is_read: true })))
    setUnreadCount(0)
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold text-text">Notifications</h1>
            {unreadCount > 0 && (
              <span className="badge bg-red-500 text-white">{unreadCount}</span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAll} className="btn-ghost text-sm flex items-center gap-1">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : notifications.length === 0 ? (
          <EmptyState title="No notifications" description="You're all caught up!" />
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <div
                key={n.id}
                className={clsx(
                  'card p-4 flex items-start gap-3 cursor-pointer',
                  !n.is_read && (TYPE_COLORS[n.type] || 'bg-primary-light border-l-4 border-primary'),
                  n.is_read && 'opacity-70'
                )}
                onClick={() => !n.is_read && markRead(n.id)}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-text">{n.title}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </p>
                </div>
                {!n.is_read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
