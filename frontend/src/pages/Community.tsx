import {
  BarChart3,
  Megaphone,
  MessageCircle,
  Pin,
  Plus,
  Send,
  Trash2,
  Vote,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnnouncementFormModal } from '../components/community/AnnouncementFormModal'
import { PollFormModal } from '../components/community/PollFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { Announcement, ChatMessage, CommunityStats, Poll } from '../types/community'
import { priorityLabel } from '../types/community'

type Tab = 'announcements' | 'polls' | 'chat'

export function Community() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const [tab, setTab] = useState<Tab>('announcements')
  const [stats, setStats] = useState<CommunityStats | null>(null)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [polls, setPolls] = useState<Poll[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [annModalOpen, setAnnModalOpen] = useState(false)
  const [pollModalOpen, setPollModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const load = useCallback(() => {
    api.community.stats().then(setStats).catch(() => {})
    api.community.announcements.list().then(setAnnouncements).catch(() => {})
    api.community.polls.list().then(setPolls).catch(() => {})
    api.community.messages.list().then(setMessages).catch(() => {})
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (tab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, tab])

  const handleDeleteAnn = async (id: string) => {
    if (!confirm('¿Eliminar aviso?')) return
    try {
      await api.community.announcements.delete(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const handleVote = async (pollId: string, optionId: string) => {
    setBusy(true)
    try {
      await api.community.polls.vote(pollId, optionId)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    setBusy(true)
    try {
      const msg = await api.community.messages.send(chatInput.trim())
      setMessages((prev) => [...prev, msg])
      setChatInput('')
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof Megaphone }[] = [
    { id: 'announcements', label: 'Avisos', icon: Megaphone },
    { id: 'polls', label: 'Encuestas', icon: BarChart3 },
    { id: 'chat', label: 'Chat vecinal', icon: MessageCircle },
  ]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Comunidad</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {user?.community ?? 'Tu edificio'} — avisos, encuestas y chat
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Avisos" value={stats.announcements} icon={Megaphone} accent />
          <StatCard label="Encuestas activas" value={stats.activePolls} icon={BarChart3} />
          <StatCard label="Mensajes hoy" value={stats.messagesToday} icon={MessageCircle} />
          <StatCard label="Fijados" value={stats.pinnedCount} icon={Pin} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-domo-deepblue/10 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
              tab === id
                ? 'bg-domo-cobalt text-white'
                : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'announcements' && (
        <div className="space-y-4">
          {isAdmin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAnnModalOpen(true)}
                className="btn-primary text-sm px-4 py-2.5 gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Nuevo aviso
              </button>
            </div>
          )}
          <div className="space-y-3">
            {announcements.map((a) => (
              <article
                key={a.id}
                className={`glass-panel p-5 ${
                  a.priority === 'urgent' ? 'border-l-4 border-l-red-500' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {a.pinned && <Pin className="w-4 h-4 text-domo-cobalt" />}
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          a.priority === 'urgent' ? 'text-red-600' : 'text-domo-cobalt'
                        }`}
                      >
                        {priorityLabel[a.priority]}
                      </span>
                    </div>
                    <h3 className="font-bold text-domo-deepblue mt-1">{a.title}</h3>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAnn(a.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-domo-deepblue/80 mt-2 whitespace-pre-wrap">{a.body}</p>
                <p className="text-xs text-domo-deepblue/50 mt-3">
                  {a.authorName} · {new Date(a.createdAt).toLocaleString('es-CL')}
                </p>
              </article>
            ))}
          </div>
          {announcements.length === 0 && (
            <p className="text-center py-12 text-domo-deepblue/50 glass-panel">No hay avisos.</p>
          )}
        </div>
      )}

      {tab === 'polls' && (
        <div className="space-y-4">
          {isAdmin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPollModalOpen(true)}
                className="btn-primary text-sm px-4 py-2.5 gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Nueva encuesta
              </button>
            </div>
          )}
          <div className="space-y-4">
            {polls.map((p) => (
              <div key={p.id} className="glass-panel p-5">
                <p className="font-bold text-domo-deepblue">{p.question}</p>
                <p className="text-xs text-domo-deepblue/50 mt-1">
                  {p.totalVotes} voto(s) · {p.isOpen ? 'Abierta' : 'Cerrada'}
                  {p.endsAt && ` · hasta ${new Date(p.endsAt).toLocaleDateString('es-CL')}`}
                </p>
                <ul className="mt-4 space-y-2">
                  {p.options.map((opt) => {
                    const pct = p.totalVotes ? Math.round((opt.votes / p.totalVotes) * 100) : 0
                    const voted = p.userVotedOptionId === opt.id
                    return (
                      <li key={opt.id}>
                        {p.isOpen && !p.userVotedOptionId ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleVote(p.id, opt.id)}
                            className="w-full text-left px-4 py-2.5 rounded-xl border border-domo-deepblue/10 hover:border-domo-cobalt hover:bg-domo-cobalt/5 text-sm font-medium"
                          >
                            <Vote className="w-4 h-4 inline mr-2 text-domo-cobalt" />
                            {opt.text}
                          </button>
                        ) : (
                          <div className="px-4 py-2 rounded-xl bg-domo-softwhite border border-domo-deepblue/5">
                            <div className="flex justify-between text-sm">
                              <span className={voted ? 'font-bold text-domo-cobalt' : ''}>
                                {opt.text}
                                {voted && ' ✓'}
                              </span>
                              <span className="text-domo-deepblue/60">
                                {opt.votes} ({pct}%)
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 rounded-full bg-domo-deepblue/10 overflow-hidden">
                              <div
                                className="h-full bg-domo-cobalt rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
          {polls.length === 0 && (
            <p className="text-center py-12 text-domo-deepblue/50 glass-panel">No hay encuestas.</p>
          )}
        </div>
      )}

      {tab === 'chat' && (
        <div className="glass-panel flex flex-col h-[min(520px,70vh)]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => {
              const isMe = m.authorId === user?.id
              return (
                <div
                  key={m.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${
                      isMe
                        ? 'bg-domo-cobalt text-white rounded-br-md'
                        : 'bg-domo-softwhite border border-domo-deepblue/10 text-domo-deepblue rounded-bl-md'
                    }`}
                  >
                    {!isMe && (
                      <p className="text-[10px] font-bold opacity-70 mb-1">
                        {m.authorName}
                        {m.unitNumber ? ` · ${m.unitNumber}` : ''}
                      </p>
                    )}
                    <p>{m.message}</p>
                    <p
                      className={`text-[10px] mt-1 ${isMe ? 'text-white/70' : 'text-domo-deepblue/40'}`}
                    >
                      {new Date(m.createdAt).toLocaleTimeString('es-CL', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={chatEndRef} />
          </div>
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-domo-deepblue/10 flex gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Escribe un mensaje al edificio..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
            <button
              type="submit"
              disabled={busy || !chatInput.trim()}
              className="btn-primary px-4 py-2.5"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      <AnnouncementFormModal
        open={annModalOpen}
        onClose={() => setAnnModalOpen(false)}
        onSaved={load}
      />
      <PollFormModal open={pollModalOpen} onClose={() => setPollModalOpen(false)} onSaved={load} />
    </div>
  )
}
