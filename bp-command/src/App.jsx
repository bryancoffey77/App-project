import { useState } from 'react'
import BottomNav from './components/BottomNav'
import CommandTab from './tabs/CommandTab'
import TempleTab from './tabs/TempleTab'
import ForgeTab from './tabs/ForgeTab'
import KingdomTab from './tabs/KingdomTab'
import MindTab from './tabs/MindTab'
import { useStorage } from './hooks/useStorage'
import { STORAGE_KEYS } from './utils/constants'

export default function App() {
  const [tab, setTab] = useState('command')
  const [health] = useStorage(STORAGE_KEYS.HEALTH, {})
  const [gym] = useStorage(STORAGE_KEYS.GYM, { splits: [], logs: [] })
  const [goals] = useStorage(STORAGE_KEYS.GOALS, [])
  const [todos] = useStorage(STORAGE_KEYS.TODOS, [])
  const [brand] = useStorage(STORAGE_KEYS.BRAND, [])

  return (
    <div style={{ background: '#09090A', minHeight: '100dvh', position: 'relative' }}>
      <div style={{ display: tab === 'command' ? 'block' : 'none' }}>
        <CommandTab health={health} gym={gym} goals={goals} todos={todos} brand={brand} />
      </div>
      <div style={{ display: tab === 'temple' ? 'block' : 'none' }}>
        <TempleTab />
      </div>
      <div style={{ display: tab === 'forge' ? 'block' : 'none' }}>
        <ForgeTab />
      </div>
      <div style={{ display: tab === 'kingdom' ? 'block' : 'none' }}>
        <KingdomTab />
      </div>
      <div style={{ display: tab === 'mind' ? 'block' : 'none' }}>
        <MindTab />
      </div>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
