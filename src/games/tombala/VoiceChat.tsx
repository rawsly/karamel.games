import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Participant } from '../../shared/tombalaVoice'
import type { TableState } from '../../shared/tombala'
import { VoiceSession } from './voice'

export function VoiceChat({
  socket,
  tr,
  players,
}: {
  socket: RefObject<WebSocket | null>
  tr: boolean
  players: TableState['players']
}) {
  const session = useRef<VoiceSession | null>(null)
  const [peers, setPeers] = useState<Participant[]>([])
  const [pending, setPending] = useState(false)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState<'mic' | 'connection'>()
  function leave() {
    session.current?.close()
    session.current = null
    setPeers([])
    setPending(false)
    setMuted(false)
  }
  useEffect(() => {
    const ws = socket.current
    window.addEventListener('pagehide', leave)
    ws?.addEventListener('close', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      ws?.removeEventListener('close', leave)
      session.current?.close()
      session.current = null
    }
  }, [socket])
  async function join() {
    if (!socket.current || session.current) return
    setError(undefined)
    setPending(true)
    const voice = new VoiceSession(
      socket.current,
      (participants) => {
        setPeers(participants)
        setPending(false)
      },
      () => {
        if (session.current === voice) {
          leave()
          setError('connection')
        }
      },
    )
    session.current = voice
    try {
      await voice.join()
    } catch {
      if (session.current === voice) {
        leave()
        setError('mic')
      }
    }
  }
  return (
    <div className="tb-voice">
      {!peers.length && !pending ? (
        <button onClick={() => void join()}>
          {tr ? 'Sesli sohbete katıl' : 'Join voice chat'}
        </button>
      ) : (
        <>
          {pending ? (
            <span>
              {tr ? 'Mikrofon bekleniyor…' : 'Waiting for microphone…'}
            </span>
          ) : (
            <>
              <span>
                {tr ? 'Sesli sohbet' : 'Voice chat'} ·{' '}
                {players
                  .filter((p) => peers.some((peer) => peer.id === p.id))
                  .map((p) => p.name)
                  .join(', ')}
              </span>
              <button
                aria-keyshortcuts="M"
                onClick={() => {
                  session.current?.mute(!muted)
                  setMuted(!muted)
                }}
              >
                {muted
                  ? tr
                    ? 'Mikrofonu aç'
                    : 'Unmute'
                  : tr
                    ? 'Mikrofonu sustur'
                    : 'Mute'}
              </button>
            </>
          )}
          <button aria-keyshortcuts="L" onClick={leave}>
            {tr ? 'Sesli sohbetten ayrıl' : 'Leave voice chat'}
          </button>
        </>
      )}
      {error && (
        <span role="alert">
          {error === 'mic'
            ? tr
              ? 'Mikrofon kullanılamıyor. Sessiz oynayabilirsin.'
              : 'Microphone unavailable. You can play without voice.'
            : tr
              ? 'Ses bağlantısı kesildi. Tekrar katılabilirsin.'
              : 'Audio disconnected. You can rejoin.'}
        </span>
      )}
    </div>
  )
}
