export function PrimaryButton({ children, onClick, className = '', disabled = false, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn-primary ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({ children, onClick, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`btn-ghost ${className}`}
    >
      {children}
    </button>
  )
}

export function IconButton({ children, onClick, className = '', title = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`text-dim hover:text-primary transition-colors p-1 rounded ${className}`}
    >
      {children}
    </button>
  )
}
