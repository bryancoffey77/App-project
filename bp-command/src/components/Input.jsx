export default function Input({
  value,
  onChange,
  onKeyDown,
  placeholder = '',
  type = 'text',
  className = '',
  min,
  max,
  step,
  autoFocus,
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      autoFocus={autoFocus}
      className={`input-field ${className}`}
    />
  )
}
