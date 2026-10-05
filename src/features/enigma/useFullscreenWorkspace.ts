import { useCallback, useEffect, useRef, useState } from 'react'

// Keep the same workspace mounted in native fullscreen and the CSS fallback.
export function useFullscreenWorkspace() {
  const workspace = useRef<HTMLElement | null>(null)
  const toggleButton = useRef<HTMLButtonElement | null>(null)
  const [expanded, setExpanded] = useState(false)
  const native = useRef(false)
  const exit = useCallback(() => {
    setExpanded(false)
    if (document.fullscreenElement === workspace.current)
      void document.exitFullscreen().catch(() => {
        /* The CSS workspace can still exit. */
      })
    toggleButton.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    const element = workspace.current
    function fullscreenChanged() {
      if (document.fullscreenElement === element) native.current = true
      else if (native.current) {
        native.current = false
        exit()
      }
    }
    document.addEventListener('fullscreenchange', fullscreenChanged)
    return () => {
      document.removeEventListener('fullscreenchange', fullscreenChanged)
      if (document.fullscreenElement === element)
        void document.exitFullscreen().catch(() => {
          /* Navigation must remain usable. */
        })
    }
  }, [exit])
  useEffect(() => {
    if (!expanded) return
    toggleButton.current?.focus({ preventScroll: true })
    const background = [...(workspace.current?.parentElement?.children ?? [])]
      .filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement && element !== workspace.current,
      )
      .map((element) => ({ element, inert: element.inert }))
    for (const { element } of background) element.inert = true
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        exit()
      }
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
      document.body.style.overflow = overflow
      for (const { element, inert } of background) element.inert = inert
    }
  }, [expanded, exit])
  async function toggle() {
    if (expanded) {
      exit()
      return
    }
    setExpanded(true)
    try {
      await workspace.current?.requestFullscreen?.()
    } catch {
      /* Use the viewport-sized fallback. */
    }
  }
  return { workspace, toggleButton, expanded, toggle }
}
