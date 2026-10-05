import { expect, it } from 'vitest'
import { drawingShortcut } from './drawingTools'
it('handles drawing undo for Ctrl and Cmd without overriding native editing or redo', () => {
  for (const modifier of [{ ctrlKey: true }, { metaKey: true }]) {
    expect(
      drawingShortcut(new KeyboardEvent('keydown', { key: 'z', ...modifier })),
    ).toEqual({ kind: 'undo' })
    expect(
      drawingShortcut(
        new KeyboardEvent('keydown', { key: 'z', shiftKey: true, ...modifier }),
      ),
    ).toBeNull()
    const input = document.createElement('input')
    const event = new KeyboardEvent('keydown', { key: 'z', ...modifier })
    input.dispatchEvent(event)
    expect(drawingShortcut(event)).toBeNull()
  }
})
it('maps colors, size cycling and eraser without stealing editing or native control keys', () => {
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: 'z' }))).toEqual({
    kind: 'size',
    direction: -1,
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: 'x' }))).toEqual({
    kind: 'size',
    direction: 1,
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: '2' }))).toEqual({
    kind: 'color',
    index: 1,
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: '[' }))).toEqual({
    kind: 'size',
    direction: -1,
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: 'e' }))).toEqual({
    kind: 'eraser',
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: 'f' }))).toEqual({
    kind: 'tool',
    tool: 'bucket',
  })
  expect(drawingShortcut(new KeyboardEvent('keydown', { key: 'b' }))).toEqual({
    kind: 'tool',
    tool: 'brush',
  })
  for (const tag of ['input', 'textarea', 'select', 'button', 'a']) {
    const target = document.createElement(tag)
    const event = new KeyboardEvent('keydown', { key: '2', bubbles: true })
    target.dispatchEvent(event)
    expect(drawingShortcut(event)).toBeNull()
  }
  for (const init of [
    { key: '2', ctrlKey: true },
    { key: '2', metaKey: true },
    { key: 'e', altKey: true },
    { key: ']', repeat: true },
    { key: '2', isComposing: true },
  ])
    expect(drawingShortcut(new KeyboardEvent('keydown', init))).toBeNull()
})
