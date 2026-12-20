import { useEffect, useRef, useState, type RefObject } from 'react'
import { CHAT_LIMIT, type ChatMessage } from '../../shared/tombala'

export function RoomChat({
  socket,
  tr,
}: {
  socket: RefObject<WebSocket | null>
  tr: boolean
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [unread, setUnread] = useState(0)
  const [rejected, setRejected] = useState(false)
  const box = useRef<HTMLDetailsElement>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ws = socket.current
    function receive(event: MessageEvent<string>) {
      const data = JSON.parse(event.data) as
        ChatMessage | { type: 'chatRejected' }
      if (data.type === 'chatRejected') {
        setRejected(true)
        return
      }
      if (data.type !== 'chat') return
      setMessages((previous) => [...previous.slice(-49), data])
      if (!box.current?.open) setUnread((n) => n + 1)
    }
    ws?.addEventListener('message', receive)
    return () => ws?.removeEventListener('message', receive)
  }, [socket])
  function bottom() {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }
  useEffect(bottom, [messages])
  return (
    <details
      className="tb-chat"
      ref={box}
      onToggle={(e) => {
        if (e.currentTarget.open) {
          setUnread(0)
          bottom()
        }
      }}
    >
      <summary>
        {tr ? 'Oda sohbeti' : 'Room chat'}
        {unread > 0 && <b> ({unread})</b>}
      </summary>
      <div role="log" ref={log} aria-label={tr ? 'Mesajlar' : 'Messages'}>
        {messages.map((m) => (
          <p key={m.id}>
            <strong>{m.name}</strong> {m.text}
          </p>
        ))}
      </div>
      <form
        className="flex items-center gap-1"
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.trim()) return
          socket.current?.send(
            JSON.stringify({ type: 'chat', text: draft.trim() }),
          )
          setDraft('')
          setRejected(false)
        }}
      >
        <input
          aria-label={tr ? 'Sohbet mesajı' : 'Chat message'}
          placeholder={tr ? 'Mesaj yaz…' : 'Write a message…'}
          maxLength={CHAT_LIMIT}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button disabled={!draft.trim()}>{tr ? 'Gönder' : 'Send'}</button>
      </form>
      {rejected && (
        <small role="alert">
          {tr
            ? 'Mesaj gönderilemedi. Mesajlar arasında bir saniye bekle.'
            : 'Message not sent. Wait one second between messages.'}
        </small>
      )}
    </details>
  )
}
