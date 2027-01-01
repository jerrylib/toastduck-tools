import { Icon } from '../ToolUI'
import { useState } from 'react'

export function Field({
  label,
  english,
  value,
  onChange,
  type = 'text',
  options = null,
  placeholder = '',
  wide = false,
  disabled = false,
  hint = '',
  rows = 3,
}) {
  const common = {
    value: value ?? '',
    placeholder,
    disabled,
    onChange: (event) => onChange?.(event.target.value),
  }

  return (
    <label className={`td-field${wide ? ' td-field--wide' : ''}${disabled ? ' td-field--disabled' : ''}`}>
      <span className="td-field-label">{label} {english && <small lang="en">{english}</small>}</span>
      {options ? (
        <select {...common}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea {...common} rows={rows} />
      ) : (
        <input {...common} type={type} inputMode={type === 'number' ? 'decimal' : undefined} />
      )}
      {hint ? <span className="td-field-hint">{hint}</span> : null}
    </label>
  )
}

export function Section({ number, title, subtitle = '', action = null, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="td-section">
      <div className="td-section-head">
        <button type="button" className="td-section-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          <span className="td-index">{number}</span>
          <span className="td-section-title">{title}</span>
          {subtitle ? <small className="td-section-sub">{subtitle}</small> : null}
          <Icon name="down" />
        </button>
        {action}
      </div>
      {open ? <div className="td-section-body">{children}</div> : null}
    </section>
  )
}

export function Checkbox({ label, checked, onChange, disabled = false }) {
  return (
    <label className={`td-checkbox${disabled ? ' td-field--disabled' : ''}`}>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}

export function Grid({ columns = 3, children }) {
  return <div className="td-grid" style={{ '--td-columns': columns }}>{children}</div>
}
