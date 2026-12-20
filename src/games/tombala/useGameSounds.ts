import { useEffect, useRef, useState } from 'react'
import { getBrowserStorage } from '../../platform/browserStorage'
import { MIX_MS } from '../../shared/tombala'

const key = 'karamel.tombala.sounds'
function initial() {
  try {
    return getBrowserStorage().getItem(key) !== 'off'
  } catch {
    return true
  }
}

// Damped resonances model wooden pieces striking each other inside a cloth bag.
function sound(context: AudioContext, bag: boolean) {
  const rate = context.sampleRate
  const length = Math.floor(rate * (bag ? (MIX_MS - 80) / 1000 : 0.095))
  const buffer = context.createBuffer(1, length, rate)
  const data = buffer.getChannelData(0)
  if (bag) {
    let slow = 0,
      fast = 0
    for (let i = 0; i < length; i++) {
      const noise = Math.random() * 2 - 1
      slow += 0.045 * (noise - slow)
      fast += 0.35 * (noise - fast)
      const t = i / length
      const sweep =
        Math.sin(Math.PI * t) * (0.45 + 0.55 * Math.sin(3 * Math.PI * t) ** 2)
      data[i] = 0.25 * (fast - slow) * sweep
    }
  }
  for (let hit = 0; hit < (bag ? 36 : 1); hit++) {
    const start = bag ? Math.floor(Math.random() * (length - rate * 0.08)) : 0
    const frequency = bag ? 375 + Math.random() * 625 : 820
    const strength = bag ? 0.045 + Math.random() * 0.055 : 0.19
    for (let i = 0; i < rate * 0.079; i++) {
      const t = i / rate
      const phase = 2 * Math.PI * frequency * t
      data[start + i] +=
        strength *
        Math.exp(-75 * t) *
        (Math.sin(phase) +
          0.45 * Math.sin(phase * 2.38) +
          0.25 * (Math.random() * 2 - 1))
    }
  }
  return buffer
}

export function useGameSounds(mixing: boolean) {
  const [enabled, setEnabled] = useState(initial)
  const context = useRef<AudioContext | null>(null)
  function activate() {
    try {
      const ctx = (context.current ??= new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    } catch {
      /* Audio is optional. */
    }
  }
  function stop() {
    const ctx = context.current
    context.current = null
    if (ctx) void ctx.close().catch(() => {})
  }
  useEffect(() => stop, [])
  function play(bag: boolean) {
    const ctx = context.current
    if (!ctx || ctx.state !== 'running') return
    const source = ctx.createBufferSource()
    source.buffer = sound(ctx, bag)
    source.connect(ctx.destination)
    source.start()
    return source
  }
  useEffect(() => {
    if (!mixing) return
    const source = play(true)
    return () => source?.stop()
  }, [mixing])
  function toggle(value: boolean) {
    setEnabled(value)
    if (value) activate()
    else stop()
    try {
      getBrowserStorage().setItem(key, value ? 'on' : 'off')
    } catch {
      /* Keep this session's preference. */
    }
  }
  return {
    enabled,
    toggle,
    activate: () => {
      if (enabled) activate()
    },
    tap: () => play(false),
  }
}
