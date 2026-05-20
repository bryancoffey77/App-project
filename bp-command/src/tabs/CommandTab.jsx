import { useState, useRef, useEffect } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS } from '../utils/constants'
import { todayStr, uid, fmtDateFull } from '../utils/helpers'
import { callOverseer } from '../api/claude'
import Card from '../components/Card'
import { PrimaryButton, GhostButton, IconButton } from '../components/Button'
import Input from '../components/Input'

function buildContext(health, gym, goals, todos, brand) {
  const today = todayStr()
  const todayHealth = health[today] || {}
  const todayTodos = todos.filter(t => t.date === today)
  const todayDone = todayTodos.filter(t => t.done).length
  const templeChecked = todayHealth.temple ? todayHealth.temple.filter(Boolean).length : 0
  const recentWorkout = gym.logs && gym.logs.length > 0 ? gym.logs[gym.logs.length - 1] : null

  return JSON.stringify({
    date: today,
    sleep: todayHealth.sleep || null,
    sleepQuality: todayHealth.quality || null,
    hrv: todayHealth.hrv || null,
    rhr: todayHealth.rhr || null,
    templeProtocolComplete: `${templeChecked}/8`,
    tasksToday: `${todayDone}/${todayTodos.length}`,
    activeGoals: goals.filter(g => !g.done).length,
    recentWorkout: recentWorkout ? `${recentWorkout.splitName} on ${recentWorkout.date}` : 'None logged',
    brandTargets: (brand || []).map(b => `${b.name}: ${b.current}/${b.goal} ${b.unit}`).join(', ') || 'None set',
  })
}

export default function CommandTab({ health, gym, goals: propGoals, todos: propTodos, brand }) {
  const [goals, setGoals] = useStorage(STORAGE_KEYS.GOALS, [])
  const [todos, setTodos] = useStorage(STORAGE_KEYS.TODOS, [])
  const [chat, setChat] = useStorage(STORAGE_KEYS.CHAT, [])
  const [input, setInput] = useState('')
  const [goalInput, setGoalInput] = useState('')
  const [todoInput, setTodoInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)
  const today = todayStr()

  const todayTodos = todos.filter(t => t.date === today)
  const doneTodos = todayTodos.filter(t => t.done)
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat, loading])

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input.trim(), id: uid(), ts: Date.now() }
    const newChat = [...chat, userMsg].slice(-19)
    setChat(newChat)
    setInput('')
    setLoading(true)

    try {
      const context = buildContext(health, gym, goals, todos, brand)
      const apiMessages = newChat.map(m => ({ role: m.role, content: m.content }))
      const reply = await callOverseer(apiMessages, context)
      const assistantMsg = { role: 'assistant', content: reply, id: uid(), ts: Date.now() }
      setChat(prev => [...prev, assistantMsg].slice(-20))
    } catch (e) {
      const errMsg = { role: 'assistant', content: `[Error: ${e.message}]`, id: uid(), ts: Date.now(), error: true }
      setChat(prev => [...prev, errMsg].slice(-20))
    } finally {
      setLoading(false)
    }
  }

  function handleChatKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function addGoal(e) {
    e.preventDefault()
    if (!goalInput.trim()) return
    setGoals(prev => [...prev, { id: uid(), text: goalInput.trim(), done: false }])
    setGoalInput('')
  }

  function toggleGoal(id) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, done: !g.done } : g))
  }

  function deleteGoal(id) {
    setGoals(prev => prev.filter(g => g.id !== id))
  }

  function addTodo(e) {
    e.preventDefault()
    if (!todoInput.trim()) return
    setTodos(prev => [...prev, { id: uid(), text: todoInput.trim(), done: false, date: today }])
    setTodoInput('')
  }

  function toggleTodo(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  const now = new Date()
  const dateStr = fmtDateFull(today)

  return (
    <div className="tab-content px-4 space-y-4">
      {/* Header */}
      <div className="pt-2">
        <p className="section-label">{dateStr}</p>
        <div className="flex items-end justify-between">
          <h1 className="font-display text-2xl font-semibold text-primary leading-tight">
            B·P Command
          </h1>
          {todayTodos.length > 0 && (
            <span className="font-mono text-sm text-gold">
              {doneTodos.length}/{todayTodos.length} done
            </span>
          )}
        </div>
      </div>

      {/* Overseer Chat */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <span
            className="pulse-dot w-2 h-2 rounded-full"
            style={{ background: apiKey ? '#4DB87A' : '#D95555' }}
          />
          <span className="section-label">Overseer</span>
          {chat.length > 0 && (
            <button
              onClick={() => setChat([])}
              className="ml-auto text-faint hover:text-dim text-xs transition-colors"
            >
              clear
            </button>
          )}
        </div>

        {/* Chat messages */}
        <div
          className="space-y-3 overflow-y-auto mb-3"
          style={{ maxHeight: '300px', minHeight: chat.length === 0 ? '80px' : undefined }}
        >
          {chat.length === 0 && (
            <div className="flex items-center justify-center h-20">
              <p className="text-dim text-sm text-center">
                {apiKey
                  ? 'The Overseer is watching. Ask anything.'
                  : 'Add VITE_ANTHROPIC_API_KEY to .env to activate.'}
              </p>
            </div>
          )}

          {chat.map(msg => (
            <div
              key={msg.id}
              className={`fade-in flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className="max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed"
                style={{
                  background: msg.role === 'user' ? '#C8922A22' : '#18181A',
                  border: msg.role === 'user' ? '1px solid #C8922A44' : '1px solid #252527',
                  color: msg.error ? '#D95555' : '#E6E2DA',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div
                className="rounded-xl px-3 py-3 flex gap-1 items-center"
                style={{ background: '#18181A', border: '1px solid #252527' }}
              >
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleChatKey}
            placeholder="Speak to the Overseer…"
            rows={1}
            className="input-field resize-none"
            style={{ lineHeight: '1.4', minHeight: '38px', maxHeight: '120px' }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="btn-primary px-3 py-2 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ↑
          </button>
        </div>
      </Card>

      {/* Today's Tasks */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <span className="section-label">Today's Tasks</span>
          <span className="font-mono text-xs text-dim">
            {doneTodos.length}/{todayTodos.length}
          </span>
        </div>

        <form onSubmit={addTodo} className="flex gap-2 mb-3">
          <Input
            value={todoInput}
            onChange={e => setTodoInput(e.target.value)}
            placeholder="Add task…"
          />
          <button type="submit" className="btn-primary px-3 py-2 shrink-0">+</button>
        </form>

        {todayTodos.length === 0 ? (
          <p className="text-dim text-sm text-center py-4">No tasks yet. Build the day.</p>
        ) : (
          <div className="space-y-2">
            {todayTodos.map(t => (
              <div key={t.id} className="flex items-center gap-3">
                <button
                  onClick={() => toggleTodo(t.id)}
                  className="shrink-0 w-5 h-5 rounded flex items-center justify-center transition-colors"
                  style={{
                    background: t.done ? '#C8922A' : 'transparent',
                    border: `2px solid ${t.done ? '#C8922A' : '#252527'}`,
                  }}
                >
                  {t.done && <span className="text-bg text-xs font-bold">✓</span>}
                </button>
                <span
                  className="flex-1 text-sm"
                  style={{ color: t.done ? '#7A7670' : '#E6E2DA', textDecoration: t.done ? 'line-through' : 'none' }}
                >
                  {t.text}
                </span>
                <IconButton onClick={() => deleteTodo(t.id)} title="Remove">
                  <span className="text-xs">✕</span>
                </IconButton>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Goals */}
      <Card>
        <div className="mb-3">
          <span className="section-label">Goals</span>
        </div>

        <form onSubmit={addGoal} className="flex gap-2 mb-3">
          <Input
            value={goalInput}
            onChange={e => setGoalInput(e.target.value)}
            placeholder="Add goal…"
          />
          <button type="submit" className="btn-primary px-3 py-2 shrink-0">+</button>
        </form>

        {goals.length === 0 ? (
          <p className="text-dim text-sm text-center py-4">Define what you're building toward.</p>
        ) : (
          <div className="space-y-2">
            {goals.map(g => (
              <div key={g.id} className="flex items-center gap-3">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="shrink-0 w-5 h-5 rounded flex items-center justify-center transition-colors"
                  style={{
                    background: g.done ? '#4DB87A' : 'transparent',
                    border: `2px solid ${g.done ? '#4DB87A' : '#252527'}`,
                  }}
                >
                  {g.done && <span className="text-bg text-xs font-bold">✓</span>}
                </button>
                <span
                  className="flex-1 text-sm"
                  style={{ color: g.done ? '#7A7670' : '#E6E2DA', textDecoration: g.done ? 'line-through' : 'none' }}
                >
                  {g.text}
                </span>
                <IconButton onClick={() => deleteGoal(g.id)} title="Remove">
                  <span className="text-xs">✕</span>
                </IconButton>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div style={{ height: '8px' }} />
    </div>
  )
}
