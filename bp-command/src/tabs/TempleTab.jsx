import { useState } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS, TEMPLE_ITEMS, SOBRIETY_START, SR_START } from '../utils/constants'
import { todayStr, getLast7Days, fmtDate, daysSince, pct } from '../utils/helpers'
import Card from '../components/Card'
import Input from '../components/Input'

function BarChart({ days, healthData }) {
  const today = todayStr()
  const maxH = 60

  return (
    <div className="flex items-end gap-1.5 h-16">
      {days.map(day => {
        const d = healthData[day] || {}
        const checked = d.temple ? d.temple.filter(Boolean).length : 0
        const p = pct(checked, TEMPLE_ITEMS.length)
        const height = Math.max((p / 100) * maxH, p > 0 ? 4 : 2)
        const isToday = day === today

        let color = '#252527'
        if (p > 0) {
          if (isToday) color = '#C8922A'
          else if (p >= 75) color = '#4DB87A'
          else if (p >= 40) color = '#D4A843'
          else color = '#D95555'
        }

        return (
          <div key={day} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-sm transition-all"
              style={{ height: `${height}px`, background: color, minHeight: '2px' }}
            />
            <span className="font-mono text-faint" style={{ fontSize: '0.5rem' }}>
              {fmtDate(day).slice(0, 3)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function TempleTab() {
  const [health, setHealth] = useStorage(STORAGE_KEYS.HEALTH, {})
  const [sovereigntyOpen, setSovereigntyOpen] = useState(false)
  const today = todayStr()
  const todayData = health[today] || { sleep: '', quality: '', hrv: '', rhr: '', temple: Array(8).fill(false) }

  function updateBiometric(field, val) {
    setHealth(prev => ({
      ...prev,
      [today]: { ...todayData, [field]: val },
    }))
  }

  function toggleTemple(idx) {
    const currentTemple = todayData.temple || Array(TEMPLE_ITEMS.length).fill(false)
    const updated = [...currentTemple]
    updated[idx] = !updated[idx]
    setHealth(prev => ({
      ...prev,
      [today]: { ...todayData, temple: updated },
    }))
  }

  const temple = todayData.temple || Array(TEMPLE_ITEMS.length).fill(false)
  const checkedCount = temple.filter(Boolean).length
  const completionPct = pct(checkedCount, TEMPLE_ITEMS.length)
  const last7 = getLast7Days()
  const sobrietyDays = daysSince(SOBRIETY_START)
  const srDays = daysSince(SR_START)

  return (
    <div className="tab-content px-4 space-y-4">
      <div className="pt-2">
        <h1 className="font-display text-2xl font-semibold text-primary">Temple</h1>
        <p className="section-label mt-0.5">Health & Protocol</p>
      </div>

      {/* Biometrics */}
      <Card>
        <p className="section-label mb-3">Daily Biometrics</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="section-label block mb-1">Sleep hrs</label>
            <Input
              type="number"
              value={todayData.sleep || ''}
              onChange={e => updateBiometric('sleep', e.target.value)}
              placeholder="7.5"
              step="0.5"
              min="0"
              max="24"
            />
          </div>
          <div>
            <label className="section-label block mb-1">Quality /10</label>
            <Input
              type="number"
              value={todayData.quality || ''}
              onChange={e => updateBiometric('quality', e.target.value)}
              placeholder="8"
              min="1"
              max="10"
            />
          </div>
          <div>
            <label className="section-label block mb-1">HRV ms</label>
            <Input
              type="number"
              value={todayData.hrv || ''}
              onChange={e => updateBiometric('hrv', e.target.value)}
              placeholder="65"
              min="0"
            />
          </div>
          <div>
            <label className="section-label block mb-1">RHR bpm</label>
            <Input
              type="number"
              value={todayData.rhr || ''}
              onChange={e => updateBiometric('rhr', e.target.value)}
              placeholder="52"
              min="0"
            />
          </div>
        </div>
      </Card>

      {/* Temple Protocol */}
      <Card>
        <div className="flex items-center justify-between mb-1">
          <p className="section-label">Temple Protocol</p>
          <span
            className="font-mono text-sm font-medium"
            style={{ color: completionPct === 100 ? '#4DB87A' : completionPct >= 50 ? '#C8922A' : '#7A7670' }}
          >
            {completionPct}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 rounded-full mb-4" style={{ background: '#252527' }}>
          <div
            className="h-1 rounded-full transition-all"
            style={{
              width: `${completionPct}%`,
              background: completionPct === 100 ? '#4DB87A' : '#C8922A',
            }}
          />
        </div>

        <div className="space-y-2">
          {TEMPLE_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => toggleTemple(idx)}
              className="w-full flex items-center gap-3 py-2 rounded-lg transition-all active:opacity-70"
              style={{
                background: temple[idx] ? '#4DB87A11' : 'transparent',
                border: `1px solid ${temple[idx] ? '#4DB87A44' : 'transparent'}`,
              }}
            >
              <div
                className="shrink-0 w-6 h-6 rounded flex items-center justify-center transition-all"
                style={{
                  background: temple[idx] ? '#4DB87A' : 'transparent',
                  border: `2px solid ${temple[idx] ? '#4DB87A' : '#252527'}`,
                }}
              >
                {temple[idx] && <span className="text-bg text-xs font-bold">✓</span>}
              </div>
              <span className="text-sm flex-1 text-left" style={{ color: temple[idx] ? '#4DB87A' : '#E6E2DA' }}>
                {item.icon} {item.label}
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* 7-day chart */}
      <Card>
        <p className="section-label mb-3">7-Day Protocol Streak</p>
        <BarChart days={last7} healthData={health} />
        <div className="flex gap-4 mt-3 justify-center">
          {[
            { color: '#4DB87A', label: '≥75%' },
            { color: '#D4A843', label: '≥40%' },
            { color: '#D95555', label: '<40%' },
            { color: '#C8922A', label: 'Today' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-sm" style={{ background: item.color }} />
              <span className="font-mono text-dim" style={{ fontSize: '0.55rem' }}>{item.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Sovereignty */}
      <Card>
        <button
          onClick={() => setSovereigntyOpen(prev => !prev)}
          className="w-full flex items-center justify-between"
        >
          <span className="section-label">Sovereignty</span>
          <span className="text-dim text-sm">{sovereigntyOpen ? '▲' : '▼'}</span>
        </button>

        {sovereigntyOpen && (
          <div className="mt-4 grid grid-cols-2 gap-4 fade-in">
            <div className="text-center">
              <div
                className="font-mono font-medium mb-1"
                style={{ fontSize: '2.5rem', color: '#C8922A', letterSpacing: '-0.02em' }}
              >
                {sobrietyDays}
              </div>
              <p className="section-label">days sober</p>
              <p className="text-dim text-xs mt-1">since Sep 4, 2025</p>
            </div>
            <div className="text-center">
              <div
                className="font-mono font-medium mb-1"
                style={{ fontSize: '2.5rem', color: '#C8922A', letterSpacing: '-0.02em' }}
              >
                {srDays}
              </div>
              <p className="section-label">days retained</p>
              <p className="text-dim text-xs mt-1">since Nov 6, 2025</p>
            </div>
          </div>
        )}
      </Card>

      <div style={{ height: '8px' }} />
    </div>
  )
}
