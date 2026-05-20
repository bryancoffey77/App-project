const TABS = [
  { id: 'command', label: 'COMMAND', icon: '⚔' },
  { id: 'temple', label: 'TEMPLE', icon: '♦' },
  { id: 'forge', label: 'FORGE', icon: '◈' },
  { id: 'kingdom', label: 'KINGDOM', icon: '◉' },
  { id: 'mind', label: 'MIND', icon: '✦' },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-50"
      style={{
        background: 'rgba(9,9,10,0.95)',
        backdropFilter: 'blur(12px)',
        borderTop: '1px solid #252527',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex">
        {TABS.map(tab => {
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-all active:opacity-70"
              style={{
                borderTop: isActive ? '2px solid #C8922A' : '2px solid transparent',
                background: 'none',
                border: 'none',
                borderTop: isActive ? '2px solid #C8922A' : '2px solid transparent',
                cursor: 'pointer',
                color: isActive ? '#C8922A' : '#353537',
              }}
            >
              <span style={{ fontSize: '1rem', lineHeight: 1 }}>{tab.icon}</span>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.45rem',
                letterSpacing: '0.15em',
                fontWeight: 500,
              }}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
