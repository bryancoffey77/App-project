import { useState } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS } from '../utils/constants'
import { todayStr } from '../utils/helpers'
import { callWisdom } from '../api/claude'
import Card from '../components/Card'

const TRADITION_COLORS = {
  'Jesus / Gospels': '#C8922A',
  'Gospel of Thomas': '#D4A843',
  'Gnostic Texts': '#9B7FD4',
  'Hermetic Principles': '#6B9FD4',
  'Taoism': '#4DB87A',
  'Carl Jung': '#6DB3B3',
  'Buddhism': '#D4A843',
  'Stoicism': '#7A7670',
  'Neville Goddard': '#C8922A',
  'Nietzsche': '#D95555',
}

function TraditionBadge({ tradition }) {
  const color = TRADITION_COLORS[tradition] || '#7A7670'
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-full text-bg font-mono"
      style={{ background: color, fontSize: '0.6rem', letterSpacing: '0.1em' }}
    >
      {tradition}
    </span>
  )
}

export default function MindTab() {
  const [stored, setStored] = useStorage(STORAGE_KEYS.QUOTE, null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const today = todayStr()

  const hasToday = stored && stored.date === today
  const quote = hasToday ? stored : null

  async function fetchWisdom() {
    setLoading(true)
    setError(null)
    try {
      const data = await callWisdom()
      setStored({ date: today, ...data })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

  return (
    <div className="tab-content px-4 space-y-4">
      <div className="pt-2">
        <h1 className="font-display text-2xl font-semibold text-primary">Mind</h1>
        <p className="section-label mt-0.5">Daily Wisdom</p>
      </div>

      {!apiKey ? (
        <Card>
          <p className="text-dim text-sm text-center py-6">
            Add VITE_ANTHROPIC_API_KEY to your .env file to activate daily wisdom.
          </p>
        </Card>
      ) : quote ? (
        <div className="space-y-4 fade-in">
          <Card>
            <div className="mb-4">
              <TraditionBadge tradition={quote.tradition} />
            </div>

            <blockquote
              className="font-display text-primary leading-relaxed mb-4"
              style={{ fontSize: '1.125rem', fontWeight: 400 }}
            >
              "{quote.quote}"
            </blockquote>

            <p className="font-mono text-dim mb-4" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
              — {quote.source}
            </p>

            <div className="pt-4" style={{ borderTop: '1px solid #252527' }}>
              <p className="section-label mb-2">Reflection</p>
              <p className="text-dim text-sm leading-relaxed">{quote.reflection}</p>
            </div>
          </Card>

          <button
            onClick={fetchWisdom}
            disabled={loading}
            className="btn-ghost w-full text-sm disabled:opacity-50"
          >
            {loading ? 'Seeking…' : '↺ New teaching'}
          </button>
        </div>
      ) : (
        <Card>
          <div className="text-center py-8">
            <p className="text-4xl mb-4">✦</p>
            <p className="font-display text-primary mb-2" style={{ fontSize: '1.1rem' }}>
              Seek Today's Teaching
            </p>
            <p className="text-dim text-sm mb-6 leading-relaxed">
              Draw from the wisdom traditions — Gnostic, Hermetic, Stoic, Taoist, and beyond.
            </p>
            <button
              onClick={fetchWisdom}
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Seeking…' : 'Generate Wisdom'}
            </button>
            {error && (
              <p className="text-danger text-xs mt-3">{error}</p>
            )}
          </div>
        </Card>
      )}

      {/* Traditions reference */}
      {quote && (
        <Card>
          <p className="section-label mb-3">Traditions</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(TRADITION_COLORS).map(t => (
              <TraditionBadge key={t} tradition={t} />
            ))}
          </div>
        </Card>
      )}

      <div style={{ height: '8px' }} />
    </div>
  )
}
