import { useEffect, useState, type RefObject } from 'react'
import {
  REACTION_DELAY,
  REACTIONS,
  type Reaction,
  type TableState,
} from '../../shared/tombala'

export function Reactions({
  socket,
  tr,
  players,
  you,
}: {
  socket: RefObject<WebSocket | null>
  tr: boolean
  players: TableState['players']
  you: string
}) {
  const [target, setTarget] = useState('')
  const [notice, setNotice] = useState<Reaction>()
  const [seconds, setSeconds] = useState(0)
  const recipients = players.filter((p) => !p.bot && p.id !== you)
  const to = recipients.find((p) => p.id === target)
  useEffect(() => {
    const ws = socket.current
    let hide: ReturnType<typeof setTimeout>
    let timer: ReturnType<typeof setInterval>
    function receive(event: MessageEvent<unknown>) {
      if (typeof event.data !== 'string') return
      const data = JSON.parse(event.data) as Reaction
      if (data.type !== 'reaction') return
      setNotice(data)
      clearTimeout(hide)
      hide = setTimeout(() => setNotice(undefined), 3000)
      if (data.from !== you) return
      clearInterval(timer)
      const ready = Date.now() + REACTION_DELAY
      setSeconds(REACTION_DELAY / 1000)
      timer = setInterval(() => {
        const left = Math.max(0, Math.ceil((ready - Date.now()) / 1000))
        setSeconds(left)
        if (!left) clearInterval(timer)
      }, 250)
    }
    ws?.addEventListener('message', receive)
    return () => {
      clearInterval(timer)
      clearTimeout(hide)
      ws?.removeEventListener('message', receive)
    }
  }, [socket, you])
  if (!recipients.length) return null
  const label = tr ? 'İfade gönder' : 'Send reaction'
  return (
    <div className="tb-reactions">
      <button
        className="tb-react-toggle"
        disabled={seconds > 0}
        aria-expanded={!!to}
        onClick={() => setTarget(to ? '' : recipients[0].id)}
      >
        {label}
        {seconds > 0 ? ' · ' + seconds + 's' : ''}
      </button>
      {to && (
        <div className="tb-picker">
          <select
            aria-label={tr ? 'Alıcı' : 'Recipient'}
            value={to.id}
            onChange={(e) => setTarget(e.target.value)}
          >
            {recipients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              disabled={seconds > 0}
              onClick={() => {
                socket.current?.send(
                  JSON.stringify({ type: 'reaction', to: to.id, emoji }),
                )
                setTarget('')
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      {notice && (
        <div className="tb-notice" role="status">
          {players.find((p) => p.id === notice.from)?.name} →{' '}
          {players.find((p) => p.id === notice.to)?.name} {notice.emoji}
        </div>
      )}
    </div>
  )
}
