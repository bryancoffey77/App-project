import { useState } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS } from '../utils/constants'
import { uid, pct } from '../utils/helpers'
import Card from '../components/Card'
import { IconButton } from '../components/Button'
import Input from '../components/Input'

function ProgressBar({ current, goal, complete }) {
  const p = Math.min(pct(parseFloat(current) || 0, parseFloat(goal) || 1), 100)
  return (
    <div className="w-full h-2 rounded-full" style={{ background: '#252527' }}>
      <div
        className="h-2 rounded-full transition-all"
        style={{ width: `${p}%`, background: complete ? '#4DB87A' : '#C8922A' }}
      />
    </div>
  )
}

export default function KingdomTab() {
  const [brand, setBrand] = useStorage(STORAGE_KEYS.BRAND, [])
  const [showForm, setShowForm] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [updateVal, setUpdateVal] = useState('')
  const [form, setForm] = useState({ name: '', current: '', goal: '', unit: '', deadline: '' })

  function addTarget(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.goal) return
    setBrand(prev => [...prev, { id: uid(), ...form, current: form.current || '0' }])
    setForm({ name: '', current: '', goal: '', unit: '', deadline: '' })
    setShowForm(false)
  }

  function deleteTarget(id) {
    setBrand(prev => prev.filter(b => b.id !== id))
  }

  function submitUpdate(id) {
    if (!updateVal && updateVal !== '0') return
    setBrand(prev => prev.map(b => b.id === id ? { ...b, current: updateVal } : b))
    setUpdatingId(null)
    setUpdateVal('')
  }

  function daysToDeadline(deadline) {
    if (!deadline) return null
    const d = new Date(deadline)
    const now = new Date()
    const diff = Math.ceil((d - now) / (1000 * 60 * 60 * 24))
    return diff
  }

  return (
    <div className="tab-content px-4 space-y-4">
      <div className="pt-2">
        <h1 className="font-display text-2xl font-semibold text-primary">Kingdom</h1>
        <p className="section-label mt-0.5">Brand Targets</p>
      </div>

      {/* Add target button */}
      <div>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary w-full"
          >
            + Add Target
          </button>
        ) : (
          <Card>
            <p className="section-label mb-3">New Target</p>
            <form onSubmit={addTarget} className="space-y-3">
              <div>
                <label className="section-label block mb-1">Name</label>
                <Input
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Instagram Followers"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="section-label block mb-1">Current value</label>
                  <Input
                    type="number"
                    value={form.current}
                    onChange={e => setForm(prev => ({ ...prev, current: e.target.value }))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="section-label block mb-1">Goal value</label>
                  <Input
                    type="number"
                    value={form.goal}
                    onChange={e => setForm(prev => ({ ...prev, goal: e.target.value }))}
                    placeholder="200000"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="section-label block mb-1">Unit</label>
                  <Input
                    value={form.unit}
                    onChange={e => setForm(prev => ({ ...prev, unit: e.target.value }))}
                    placeholder="followers"
                  />
                </div>
                <div>
                  <label className="section-label block mb-1">Deadline</label>
                  <Input
                    type="date"
                    value={form.deadline}
                    onChange={e => setForm(prev => ({ ...prev, deadline: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-ghost flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">Add Target</button>
              </div>
            </form>
          </Card>
        )}
      </div>

      {/* Targets list */}
      {brand.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">◉</p>
          <p className="text-dim text-sm">No targets yet.</p>
          <p className="text-faint text-xs mt-1">Define what success looks like.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {brand.map(target => {
            const current = parseFloat(target.current) || 0
            const goal = parseFloat(target.goal) || 1
            const complete = current >= goal
            const p = Math.min(pct(current, goal), 100)
            const remaining = goal - current
            const days = daysToDeadline(target.deadline)

            return (
              <Card key={target.id}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="text-primary font-medium text-sm">{target.name}</p>
                    {target.deadline && (
                      <p className="font-mono mt-0.5" style={{ fontSize: '0.6rem', color: days !== null && days < 30 ? '#D95555' : '#7A7670' }}>
                        {days !== null ? (days <= 0 ? 'Deadline passed' : `${days}d remaining`) : target.deadline}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-xs px-2 py-0.5 rounded-full"
                      style={{ background: complete ? '#4DB87A22' : '#C8922A22', color: complete ? '#4DB87A' : '#C8922A' }}
                    >
                      {p}%
                    </span>
                    <IconButton onClick={() => deleteTarget(target.id)}>
                      <span style={{ fontSize: '0.65rem' }}>✕</span>
                    </IconButton>
                  </div>
                </div>

                <ProgressBar current={target.current} goal={target.goal} complete={complete} />

                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="font-mono text-sm text-primary">
                      {Number(target.current).toLocaleString()}
                    </span>
                    <span className="font-mono text-dim text-xs"> / {Number(target.goal).toLocaleString()} {target.unit}</span>
                  </div>

                  {!complete && (
                    <span className="font-mono text-dim" style={{ fontSize: '0.65rem' }}>
                      {remaining.toLocaleString()} to go
                    </span>
                  )}
                  {complete && (
                    <span className="font-mono text-success text-xs">Complete ✓</span>
                  )}
                </div>

                {/* Update value */}
                {updatingId === target.id ? (
                  <div className="flex gap-2 mt-3">
                    <Input
                      type="number"
                      value={updateVal}
                      onChange={e => setUpdateVal(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && submitUpdate(target.id)}
                      placeholder={`New value (${target.unit})`}
                      autoFocus
                    />
                    <button
                      onClick={() => submitUpdate(target.id)}
                      className="btn-primary px-3 py-2 shrink-0 text-xs"
                    >
                      Set
                    </button>
                    <button
                      onClick={() => { setUpdatingId(null); setUpdateVal('') }}
                      className="btn-ghost px-3 py-2 shrink-0 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setUpdatingId(target.id); setUpdateVal(target.current) }}
                    className="mt-2 text-gold text-xs hover:text-gold-light transition-colors"
                  >
                    Update value
                  </button>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <div style={{ height: '8px' }} />
    </div>
  )
}
