import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Send, MessageCircle, ArrowLeft, CheckCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import DashboardLayout from '../components/layout/DashboardLayout'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import { clsx } from 'clsx'

export default function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { user }   = useAuth()
  const [messages, setMessages]   = useState<any[]>([])
  const [rooms, setRooms]         = useState<any[]>([])
  const [roomInfo, setRoomInfo]   = useState<any>(null)
  const [input, setInput]         = useState('')
  const [sending, setSending]     = useState(false)
  const [loading, setLoading]     = useState(true)
  const bottomRef  = useRef<HTMLDivElement>(null)
  const pollRef    = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load all rooms on mount
  useEffect(() => {
    api.get('/chat/rooms')
      .then(r => setRooms(r.data.rooms || []))
      .catch(() => {})
  }, [])

  // Load messages when roomId changes
  useEffect(() => {
    if (!roomId) { setLoading(false); return }
    loadMessages()
    pollRef.current = setInterval(loadMessages, 5000) // poll every 5s
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [roomId])

  const loadMessages = async () => {
    if (!roomId) return
    try {
      const r = await api.get(`/chat/rooms/${roomId}/messages`)
      setMessages(r.data.messages || [])
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch { setLoading(false) }
  }

  const sendMessage = async () => {
    if (!input.trim() || !roomId || sending) return
    setSending(true)
    const content = input.trim()
    setInput('')
    try {
      const r = await api.post(`/chat/rooms/${roomId}/messages`, { content })
      setMessages(prev => [...prev, r.data])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      // Refresh rooms list to update last message
      api.get('/chat/rooms').then(r2 => setRooms(r2.data.rooms || []))
    } catch { setInput(content) }
    setSending(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const activeRoom = rooms.find(r => String(r.room_id) === roomId)

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-120px)] gap-4">

        {/* ── Rooms sidebar ────────────────────────────────────────────── */}
        <div className="w-72 flex-shrink-0 card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-text">Messages</h2>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No conversations yet.
                <p className="mt-1 text-xs">Approve a food request to start chatting.</p>
              </div>
            ) : (
              rooms.map(room => (
                <Link
                  key={room.room_id}
                  to={`/chat/${room.room_id}`}
                  className={clsx(
                    'block p-4 hover:bg-bg transition-colors border-b border-gray-50',
                    String(room.room_id) === roomId && 'bg-primary-light border-l-4 border-l-primary'
                  )}
                >
                  {/* Avatar */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-sm">
                        {room.other_person_name?.[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-text text-sm truncate">
                          {room.other_person_name}
                        </p>
                        {room.unread_count > 0 && (
                          <span className="bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                            {room.unread_count}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 truncate">{room.donation_title}</p>
                      {room.last_message && (
                        <p className="text-xs text-gray-400 truncate mt-0.5">{room.last_message}</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* ── Chat window ───────────────────────────────────────────────── */}
        <div className="flex-1 card flex flex-col overflow-hidden">
          {!roomId ? (
            /* No room selected */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <MessageCircle className="w-14 h-14 mx-auto mb-3 opacity-20" />
                <p className="font-medium">Select a conversation</p>
                <p className="text-sm mt-1">or approve a food request to start chatting</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                <Link to="/chat" className="p-1.5 rounded-lg hover:bg-bg text-gray-500 md:hidden">
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                {activeRoom && (
                  <>
                    <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {activeRoom.other_person_name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-text">{activeRoom.other_person_name}</p>
                      <p className="text-xs text-gray-400 capitalize">{activeRoom.other_person_role} · {activeRoom.donation_title}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                  <div className="flex justify-center py-8"><LoadingSpinner /></div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No messages yet.</p>
                    <p className="text-xs mt-1">Start the conversation below!</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div
                      key={msg.id}
                      className={clsx('flex', msg.is_mine ? 'justify-end' : 'justify-start')}
                    >
                      {!msg.is_mine && (
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center mr-2 flex-shrink-0 self-end">
                          <span className="text-xs font-bold text-gray-600">
                            {msg.sender_name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className={clsx('max-w-[70%]', msg.is_mine ? 'items-end' : 'items-start', 'flex flex-col')}>
                        {!msg.is_mine && (
                          <span className="text-xs text-gray-400 mb-1 ml-1">{msg.sender_name}</span>
                        )}
                        <div className={clsx(
                          'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                          msg.is_mine
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-gray-100 text-text rounded-bl-sm'
                        )}>
                          {msg.content}
                        </div>
                        <div className={clsx(
                          'flex items-center gap-1 mt-1',
                          msg.is_mine ? 'justify-end' : 'justify-start'
                        )}>
                          <span className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                          </span>
                          {msg.is_mine && (
                            <CheckCheck className={clsx('w-3 h-3', msg.is_read ? 'text-primary' : 'text-gray-400')} />
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-100">
                <div className="flex items-end gap-2">
                  <textarea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message... (Enter to send)"
                    rows={1}
                    className="flex-1 input-field resize-none py-2.5 text-sm max-h-28"
                    style={{ minHeight: '44px' }}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || sending}
                    className="btn-primary p-3 rounded-xl flex-shrink-0 disabled:opacity-50"
                  >
                    {sending
                      ? <LoadingSpinner size="sm" />
                      : <Send className="w-4 h-4" />
                    }
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1.5">Press Enter to send · Shift+Enter for new line</p>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
