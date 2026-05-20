import { useState } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS } from '../utils/constants'
import { todayStr, uid, fmtDate, pct } from '../utils/helpers'
import Card from '../components/Card'
import { PrimaryButton, GhostButton, IconButton } from '../components/Button'
import Input from '../components/Input'

function VolumeChart({ sessions }) {
  if (!sessions || sessions.length === 0) return null
  const recent = sessions.slice(-10)
  const max = Math.max(...recent.map(s => s.volume || 0), 1)

  return (
    <div className="flex items-end gap-1 h-12 mt-2">
      {recent.map((s, i) => {
        const h = Math.max(((s.volume || 0) / max) * 48, s.volume > 0 ? 4 : 2)
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
            <div
              className="w-full rounded-sm"
              style={{ height: `${h}px`, background: i === recent.length - 1 ? '#C8922A' : '#4DB87A' }}
            />
          </div>
        )
      })}
    </div>
  )
}

function ExerciseDetail({ exercise, logs, onBack }) {
  const exLogs = logs.filter(log =>
    log.exercises && log.exercises.some(e => e.exerciseId === exercise.id)
  )

  let bestSet = null
  let allTimeVol = 0
  const sessions = exLogs.map(log => {
    const ex = log.exercises.find(e => e.exerciseId === exercise.id)
    let vol = 0
    if (ex && ex.sets) {
      ex.sets.forEach(s => {
        const w = parseFloat(s.weight) || 0
        const r = parseInt(s.reps) || 0
        const setVol = w * r
        vol += setVol
        allTimeVol += setVol
        if (!bestSet || setVol > (parseFloat(bestSet.weight) || 0) * (parseInt(bestSet.reps) || 0)) {
          bestSet = s
        }
      })
    }
    return { date: log.date, volume: vol, sets: ex?.sets || [] }
  })

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-dim hover:text-primary text-sm">← Back</button>
        <h2 className="font-display text-lg text-primary">{exercise.name}</h2>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Sessions', value: exLogs.length },
          { label: 'Best set', value: bestSet ? `${bestSet.weight}kg × ${bestSet.reps}` : '—' },
          { label: 'Last vol.', value: sessions.length > 0 ? `${sessions[sessions.length - 1].volume.toFixed(0)}kg` : '—' },
        ].map(stat => (
          <div key={stat.label} className="card text-center">
            <p className="font-mono text-sm font-medium text-primary">{stat.value}</p>
            <p className="section-label mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {sessions.length > 0 && (
        <Card>
          <p className="section-label mb-2">Volume trend</p>
          <VolumeChart sessions={sessions} />
        </Card>
      )}

      {sessions.length === 0 ? (
        <p className="text-dim text-sm text-center py-6">No sessions logged yet.</p>
      ) : (
        <Card>
          <p className="section-label mb-3">History</p>
          <div className="space-y-3">
            {[...sessions].reverse().map((s, i) => (
              <div key={i} className="border-b border-border pb-3 last:border-0 last:pb-0">
                <p className="text-dim text-xs font-mono mb-1">{fmtDate(s.date)}</p>
                {s.sets.map((set, j) => (
                  <p key={j} className="text-sm text-primary">
                    Set {j + 1}: <span className="text-gold">{set.weight}kg × {set.reps}</span>
                  </p>
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

function WorkoutLogger({ split, gym, onSave, onCancel }) {
  const today = todayStr()
  const [exercises, setExercises] = useState(
    split.exercises.map(ex => ({ exerciseId: ex.id, name: ex.name, sets: [] }))
  )

  function addSet(exIdx) {
    setExercises(prev => {
      const updated = [...prev]
      updated[exIdx] = { ...updated[exIdx], sets: [...updated[exIdx].sets, { reps: '', weight: '' }] }
      return updated
    })
  }

  function updateSet(exIdx, setIdx, field, val) {
    setExercises(prev => {
      const updated = [...prev]
      const sets = [...updated[exIdx].sets]
      sets[setIdx] = { ...sets[setIdx], [field]: val }
      updated[exIdx] = { ...updated[exIdx], sets }
      return updated
    })
  }

  function removeSet(exIdx, setIdx) {
    setExercises(prev => {
      const updated = [...prev]
      const sets = updated[exIdx].sets.filter((_, i) => i !== setIdx)
      updated[exIdx] = { ...updated[exIdx], sets }
      return updated
    })
  }

  function getPrevBest(exerciseId) {
    const exLogs = (gym.logs || []).filter(log =>
      log.exercises && log.exercises.some(e => e.exerciseId === exerciseId)
    )
    if (exLogs.length === 0) return null
    const last = exLogs[exLogs.length - 1]
    const ex = last.exercises.find(e => e.exerciseId === exerciseId)
    if (!ex || !ex.sets || ex.sets.length === 0) return null
    let best = ex.sets[0]
    ex.sets.forEach(s => {
      if ((parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0) >
        (parseFloat(best.weight) || 0) * (parseInt(best.reps) || 0)) {
        best = s
      }
    })
    return best
  }

  function finish() {
    const log = {
      id: uid(),
      date: today,
      splitId: split.id,
      splitName: split.name,
      exercises,
    }
    onSave(log)
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg text-primary">{split.name}</h2>
          <p className="section-label">{fmtDate(today)}</p>
        </div>
        <button onClick={onCancel} className="text-dim text-sm hover:text-primary">✕</button>
      </div>

      {exercises.map((ex, exIdx) => {
        const prev = getPrevBest(ex.exerciseId)
        return (
          <Card key={ex.exerciseId}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-primary text-sm font-medium">{ex.name}</p>
              {prev && (
                <span className="font-mono text-dim" style={{ fontSize: '0.6rem' }}>
                  prev best: {prev.weight}kg×{prev.reps}
                </span>
              )}
            </div>

            {ex.sets.map((set, setIdx) => (
              <div key={setIdx} className="flex items-center gap-2 mb-2">
                <span className="font-mono text-dim text-xs w-8">S{setIdx + 1}</span>
                <Input
                  type="number"
                  value={set.weight}
                  onChange={e => updateSet(exIdx, setIdx, 'weight', e.target.value)}
                  placeholder="kg"
                  className="text-center"
                  style={{ width: '70px' }}
                />
                <span className="text-dim text-xs">×</span>
                <Input
                  type="number"
                  value={set.reps}
                  onChange={e => updateSet(exIdx, setIdx, 'reps', e.target.value)}
                  placeholder="reps"
                  className="text-center"
                  style={{ width: '70px' }}
                />
                <IconButton onClick={() => removeSet(exIdx, setIdx)}>
                  <span className="text-xs">✕</span>
                </IconButton>
              </div>
            ))}

            <button
              onClick={() => addSet(exIdx)}
              className="text-gold text-sm hover:text-gold-light transition-colors"
            >
              + Add set
            </button>
          </Card>
        )
      })}

      <div className="flex gap-3">
        <button onClick={onCancel} className="btn-ghost flex-1">Cancel</button>
        <button onClick={finish} className="btn-primary flex-1">Finish Workout</button>
      </div>
    </div>
  )
}

export default function ForgeTab() {
  const [gym, setGym] = useStorage(STORAGE_KEYS.GYM, { splits: [], logs: [] })
  const [view, setView] = useState('home')
  const [selectedSplit, setSelectedSplit] = useState(null)
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [newSplitName, setNewSplitName] = useState('')
  const [addingExercise, setAddingExercise] = useState(null)
  const [newExName, setNewExName] = useState('')
  const [showNewSplit, setShowNewSplit] = useState(false)

  function createSplit(e) {
    e.preventDefault()
    if (!newSplitName.trim()) return
    const split = { id: uid(), name: newSplitName.trim(), exercises: [] }
    setGym(prev => ({ ...prev, splits: [...(prev.splits || []), split] }))
    setNewSplitName('')
    setShowNewSplit(false)
  }

  function deleteSplit(id) {
    setGym(prev => ({ ...prev, splits: (prev.splits || []).filter(s => s.id !== id) }))
  }

  function addExercise(splitId) {
    if (!newExName.trim()) return
    const ex = { id: uid(), name: newExName.trim() }
    setGym(prev => ({
      ...prev,
      splits: (prev.splits || []).map(s =>
        s.id === splitId ? { ...s, exercises: [...(s.exercises || []), ex] } : s
      ),
    }))
    setNewExName('')
    setAddingExercise(null)
  }

  function deleteExercise(splitId, exId) {
    setGym(prev => ({
      ...prev,
      splits: (prev.splits || []).map(s =>
        s.id === splitId ? { ...s, exercises: (s.exercises || []).filter(e => e.id !== exId) } : s
      ),
    }))
  }

  function saveWorkout(log) {
    setGym(prev => ({ ...prev, logs: [...(prev.logs || []), log] }))
    setView('home')
    setSelectedSplit(null)
  }

  const recentLogs = (gym.logs || []).slice(-3).reverse()

  if (view === 'workout' && selectedSplit) {
    return (
      <div className="tab-content px-4">
        <WorkoutLogger
          split={selectedSplit}
          gym={gym}
          onSave={saveWorkout}
          onCancel={() => { setView('home'); setSelectedSplit(null) }}
        />
      </div>
    )
  }

  if (view === 'exercise' && selectedExercise) {
    return (
      <div className="tab-content px-4">
        <ExerciseDetail
          exercise={selectedExercise.ex}
          logs={gym.logs || []}
          onBack={() => { setView('home'); setSelectedExercise(null) }}
        />
      </div>
    )
  }

  return (
    <div className="tab-content px-4 space-y-4">
      <div className="pt-2">
        <h1 className="font-display text-2xl font-semibold text-primary">Forge</h1>
        <p className="section-label mt-0.5">Training</p>
      </div>

      {/* Recent workouts */}
      {recentLogs.length > 0 && (
        <Card>
          <p className="section-label mb-3">Recent Sessions</p>
          <div className="space-y-2">
            {recentLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between py-1">
                <div>
                  <p className="text-sm text-primary">{log.splitName}</p>
                  <p className="font-mono text-dim" style={{ fontSize: '0.65rem' }}>{fmtDate(log.date)}</p>
                </div>
                <span className="font-mono text-dim text-xs">
                  {log.exercises?.length || 0} ex
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Training Splits */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <p className="section-label">Training Splits</p>
          <button
            onClick={() => setShowNewSplit(prev => !prev)}
            className="text-gold text-sm hover:text-gold-light transition-colors"
          >
            + New split
          </button>
        </div>

        {showNewSplit && (
          <form onSubmit={createSplit} className="flex gap-2 mb-3">
            <Input
              value={newSplitName}
              onChange={e => setNewSplitName(e.target.value)}
              placeholder="Split name (e.g. Push Day)"
              autoFocus
            />
            <button type="submit" className="btn-primary px-3 py-2 shrink-0">Add</button>
          </form>
        )}

        {(gym.splits || []).length === 0 ? (
          <p className="text-dim text-sm text-center py-4">No splits yet. Create your first training day.</p>
        ) : (
          <div className="space-y-3">
            {(gym.splits || []).map(split => (
              <div key={split.id} className="border border-border rounded-lg overflow-hidden">
                <div
                  className="flex items-center justify-between p-3"
                  style={{ background: '#18181A' }}
                >
                  <p className="text-primary text-sm font-medium">{split.name}</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setSelectedSplit(split); setView('workout') }}
                      className="btn-primary text-xs px-3 py-1"
                    >
                      Start
                    </button>
                    <IconButton onClick={() => deleteSplit(split.id)}>
                      <span className="text-xs">✕</span>
                    </IconButton>
                  </div>
                </div>

                {/* Exercises */}
                <div className="px-3 pb-3">
                  {(split.exercises || []).length === 0 ? (
                    <p className="text-faint text-xs py-2">No exercises. Add one below.</p>
                  ) : (
                    <div className="space-y-1 mt-2">
                      {(split.exercises || []).map(ex => (
                        <div key={ex.id} className="flex items-center justify-between">
                          <button
                            onClick={() => { setSelectedExercise({ ex, split }); setView('exercise') }}
                            className="text-sm text-dim hover:text-primary transition-colors text-left"
                          >
                            • {ex.name}
                          </button>
                          <IconButton onClick={() => deleteExercise(split.id, ex.id)}>
                            <span style={{ fontSize: '0.6rem' }}>✕</span>
                          </IconButton>
                        </div>
                      ))}
                    </div>
                  )}

                  {addingExercise === split.id ? (
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={newExName}
                        onChange={e => setNewExName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addExercise(split.id)}
                        placeholder="Exercise name"
                        autoFocus
                      />
                      <button
                        onClick={() => addExercise(split.id)}
                        className="btn-primary px-3 py-2 shrink-0 text-xs"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setAddingExercise(split.id); setNewExName('') }}
                      className="text-gold text-xs hover:text-gold-light transition-colors mt-2"
                    >
                      + Add exercise
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div style={{ height: '8px' }} />
    </div>
  )
}
