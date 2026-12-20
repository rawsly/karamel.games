import { useEffect, type RefObject } from 'react'

export function useTableKeys(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        root.current?.querySelector('dialog:modal') ||
        e.repeat ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      )
        return
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest('input,textarea,select,[role="textbox"]'))
      )
        return
      const key = e.key.length === 1 ? e.key.toUpperCase() : e.key
      if (!['M', 'L', 'D', 'R', 'ArrowLeft', 'ArrowRight'].includes(key)) return
      const button = root.current?.querySelector<HTMLButtonElement>(
        'button[aria-keyshortcuts="' + key + '"]:enabled',
      )
      if (!button) return
      e.preventDefault()
      button.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [root])
}
