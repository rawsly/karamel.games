import { useEffect, useId, useRef, useState } from 'react'
import { FORMATIONS, type Formation } from './tactics'

export function FormationPicker({
  label,
  value,
  onChange,
}: Readonly<{
  label: string
  value: Formation
  onChange: (formation: Formation) => void
}>) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const outside = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false)
    }
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      trigger.current?.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])
  return (
    <span
      ref={root}
      className="tactics-formation-picker"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="tactics-scoreboard-formation"
        aria-label={`${label}: ${value}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {value}
        <svg
          className="tactics-formation-chevron"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {open && (
        <span
          id={menuId}
          role="menu"
          aria-label={label}
          className="tactics-formation-menu"
          onKeyDown={(event) => {
            const options = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>('button'),
            )
            const index = options.indexOf(
              document.activeElement as HTMLButtonElement,
            )
            const next =
              event.key === 'ArrowDown'
                ? (index + 1) % options.length
                : event.key === 'ArrowUp'
                  ? (index - 1 + options.length) % options.length
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? options.length - 1
                      : null
            if (next !== null) {
              event.preventDefault()
              event.stopPropagation()
              options[next].focus()
            }
          }}
        >
          {FORMATIONS.map((formation) => (
            <button
              key={formation}
              type="button"
              role="menuitemradio"
              aria-checked={formation === value}
              tabIndex={-1}
              onClick={() => {
                onChange(formation)
                setOpen(false)
                trigger.current?.focus({ preventScroll: true })
              }}
            >
              {formation}
              <span aria-hidden="true">{formation === value ? '✓' : ''}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  )
}
