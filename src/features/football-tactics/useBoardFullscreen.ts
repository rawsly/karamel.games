import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type RefObject,
} from 'react'

export function useBoardFullscreen(
  workspace: RefObject<HTMLDivElement | null>,
  onStreaming?: () => void,
) {
  const [fullscreen, setFullscreen] = useState(false)
  const pending = useRef(false)
  const exitRequested = useRef(false)
  async function toggle() {
    if (pending.current) {
      if (fullscreen) exitRequested.current = true
      return
    }
    pending.current = true
    try {
      if (fullscreen) {
        if (
          document.fullscreenElement === workspace.current &&
          document.exitFullscreen
        )
          await document.exitFullscreen()
        setFullscreen(false)
      } else {
        setFullscreen(true)
        try {
          await workspace.current?.requestFullscreen?.()
        } catch {
          /* Keep the viewport fallback. */
        }
      }
    } finally {
      if (exitRequested.current) {
        exitRequested.current = false
        if (
          document.fullscreenElement === workspace.current &&
          document.exitFullscreen
        )
          await document.exitFullscreen()
        setFullscreen(false)
      }
      pending.current = false
    }
  }
  const key = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.repeat ||
      document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')
    )
      return
    if (
      event.target instanceof Element &&
      event.target.closest(
        'input,textarea,select,[role="menu"],[contenteditable]:not([contenteditable="false"])',
      )
    )
      return
    if (
      event.key.toLowerCase() === 's' &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      onStreaming
    ) {
      event.preventDefault()
      onStreaming()
    } else if (event.key === 'Escape' && fullscreen) {
      event.preventDefault()
      void toggle()
    }
  })
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => key(event)
    const changed = () =>
      setFullscreen(document.fullscreenElement === workspace.current)
    document.addEventListener('keydown', listener)
    document.addEventListener('fullscreenchange', changed)
    return () => {
      document.removeEventListener('keydown', listener)
      document.removeEventListener('fullscreenchange', changed)
    }
  }, [workspace])
  useEffect(() => {
    if (!fullscreen) return
    const previous = document.body.style.overflow
    const active = document.activeElement
    const siblings: { element: HTMLElement; inert: boolean }[] = []
    let current: HTMLElement | null = workspace.current
    while (current && current !== document.body) {
      for (const sibling of current.parentElement?.children ?? [])
        if (sibling !== current && sibling instanceof HTMLElement) {
          siblings.push({
            element: sibling,
            inert: sibling.hasAttribute('inert'),
          })
          sibling.setAttribute('inert', '')
        }
      current = current.parentElement
    }
    document.body.style.overflow = 'hidden'
    workspace.current
      ?.querySelector<HTMLElement>('.tactics-streaming-toggle')
      ?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previous
      for (const sibling of siblings) {
        if (sibling.inert) sibling.element.setAttribute('inert', '')
        else sibling.element.removeAttribute('inert')
      }
      if (active instanceof HTMLElement && active.isConnected)
        active.focus({ preventScroll: true })
    }
  }, [fullscreen, workspace])
  return { fullscreen, toggle }
}
