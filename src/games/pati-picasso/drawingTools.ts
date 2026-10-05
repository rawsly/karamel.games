export const DRAWING_COLORS = [
  '#2d1b29',
  '#e06458',
  '#f5a623',
  '#f5d94e',
  '#4d9b73',
  '#497bb8',
  '#a06cc3',
  '#ffffff',
]
export const BRUSH_SIZES = [4, 8, 16, 24]
type Shortcut =
  | { kind: 'color'; index: number }
  | { kind: 'size'; direction: 1 | -1 }
  | { kind: 'eraser' }
  | { kind: 'tool'; tool: 'brush' | 'bucket' }
  | { kind: 'undo' }
export function drawingShortcut(event: KeyboardEvent): Shortcut | null {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.altKey ||
    event.shiftKey
  )
    return null
  const target = event.target
  if (
    target instanceof Element &&
    target.closest(
      'input,textarea,select,[role="slider"],[role="textbox"],[contenteditable]:not([contenteditable="false"])',
    )
  )
    return null
  if (event.ctrlKey || event.metaKey)
    return event.key.toLowerCase() === 'z' ? { kind: 'undo' } : null
  if (target instanceof Element && target.closest('button,a')) return null
  if (/^[1-8]$/.test(event.key))
    return { kind: 'color', index: Number(event.key) - 1 }
  if (['[', ']', 'z', 'x'].includes(event.key.toLowerCase()))
    return {
      kind: 'size',
      direction: ['[', 'z'].includes(event.key.toLowerCase()) ? -1 : 1,
    }
  if (event.key.toLowerCase() === 'e') return { kind: 'eraser' }
  if (event.key.toLowerCase() === 'b') return { kind: 'tool', tool: 'brush' }
  if (event.key.toLowerCase() === 'f') return { kind: 'tool', tool: 'bucket' }
  return null
}
