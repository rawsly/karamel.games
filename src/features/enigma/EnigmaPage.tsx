import { useEffect, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import { EnigmaMachine } from './EnigmaMachine'
import { defaultSetup, transformMessage, type Setup } from './enigma'
import { EnigmaRoom, emptyRoom, type RoomState } from './enigmaRoom'
import { useFullscreenWorkspace } from './useFullscreenWorkspace'
import { changeRotor, connectPlug, turnLetter } from './machineSettings'

const copy = {
  en: {
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    machine: 'Machine',
    chat: 'Chat',
    guide: 'How to operate · privacy',
    learn: 'What is Enigma? · Crypto Museum (English, new tab)',
    title: 'The Enigma room',
    intro: 'Wire your machine. Find your frequency. Talk in code.',
    help: 'Change cartridges and rings on the machine. Turn the starting windows. Connect two sockets to add a cable; click a connected socket to remove it. Then flip Connect to join everyone with identical settings.',
    warning:
      'An educational public playground, not private messaging. Anyone matching or guessing your setup can join. The relay receives a setup fingerprint and Enigma ciphertext; Enigma is breakable. No server history. Leave or reload to clear your local transcript.',
    room: 'Room conversation',
    you: 'You',
    operator: 'Operator',
    connecting: 'Tuning the frequency…',
    connected: 'Connected',
    disconnected: 'Set up your machine, then connect.',
    failed:
      'Connection lost or unavailable. Your unsent draft is kept. Reconnect to try again; messages are not replayed.',
    full: 'This room is full (32 operators). Try again later.',
    members: 'operators on this frequency',
    empty:
      'Waiting for the first transmission. New arrivals see only messages sent after they join.',
    limit: 'Maximum 2,000 characters.',
    bad: 'Use A–Z, Turkish letters and ASCII punctuation only.',
    sent: 'Sending…',
    retry: 'Reconnect',
  },
  tr: {
    fullscreen: 'Tam ekran',
    exitFullscreen: 'Tam ekrandan çık',
    machine: 'Makine',
    chat: 'Sohbet',
    guide: 'Kullanım · gizlilik',
    learn: 'Enigma nedir? · Crypto Museum (İngilizce, yeni sekme)',
    title: 'Enigma odası',
    intro: 'Makinenizi bağlayın. Frekansınızı bulun. Şifreli konuşun.',
    help: 'Rotorları ve halkaları makine üzerinden değiştirin. Başlangıç konumlarını çevirin. Kablo eklemek için iki sokete, çıkarmak için bağlı sokete tıklayın. Ardından Bağlan anahtarıyla aynı ayarlara sahip herkesin odasına katılın.',
    warning:
      'Eğitim amaçlı herkese açık bir oyun; özel mesajlaşma değildir. Ayarlarınızı bilen veya tahmin eden herkes katılabilir. Aktarıcı, ayarların parmak izini ve Enigma şifreli metnini alır; Enigma kırılabilir. Sunucuda geçmiş tutulmaz. Ayrılınca veya yenileyince yerel sohbet silinir.',
    room: 'Oda sohbeti',
    you: 'Siz',
    operator: 'Operatör',
    connecting: 'Frekans ayarlanıyor…',
    connected: 'Bağlandı',
    disconnected: 'Makinenizi ayarlayın, ardından bağlanın.',
    failed:
      'Bağlantı kesildi veya kullanılamıyor. Gönderilmemiş mesajınız korundu. Yeniden bağlanın; eski mesajlar tekrar gönderilmez.',
    full: 'Oda dolu (32 operatör). Daha sonra deneyin.',
    members: 'operatör bu frekansta',
    empty:
      'İlk iletim bekleniyor. Yeni katılanlar yalnızca katıldıktan sonra gönderilen mesajları görür.',
    limit: 'En fazla 2.000 karakter.',
    bad: 'Yalnızca A–Z, Türkçe harfler ve ASCII noktalama kullanın.',
    sent: 'Gönderiliyor…',
    retry: 'Yeniden bağlan',
  },
}

export function EnigmaPage({ language }: Readonly<{ language: Language }>) {
  const t = copy[language]
  const {
    workspace: workspaceRef,
    toggleButton: fullscreenToggleRef,
    expanded,
    toggle: toggleFullscreen,
  } = useFullscreenWorkspace()
  const [panel, setPanel] = useState<'machine' | 'chat'>('machine')
  const [setup, setSetup] = useState<Setup>(defaultSetup)
  const [draft, setDraft] = useState('')
  const [selectedPlug, setSelectedPlug] = useState('')
  const [room, setRoom] = useState<RoomState>(emptyRoom)
  const [error, setError] = useState(false)
  const transcript = useRef<HTMLDivElement | null>(null)
  const followTranscript = useRef(true)
  const connection = useRef<EnigmaRoom | null>(null)
  const connected = room.status === 'connected'
  const locked = connected || room.status === 'connecting'
  const result = transformMessage(draft, setup)
  useEffect(() => () => connection.current?.close(), [])
  useEffect(() => {
    if (transcript.current && followTranscript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight
  }, [room.messages, panel])
  function leave() {
    connection.current?.close()
    connection.current = null
    setRoom({ ...emptyRoom, messages: [] })
  }
  function configure(next: Setup) {
    if (locked) return
    leave()
    setSetup(next)
    setDraft('')
    setSelectedPlug('')
    setError(false)
  }
  function edit(value: string) {
    if (room.pending) return
    if (value.length > 2000) {
      setError(true)
      return
    }
    try {
      transformMessage(value, setup)
      setDraft(value)
      setError(false)
    } catch {
      setError(true)
    }
  }
  function toggleConnection() {
    if (locked) {
      leave()
      return
    }
    connection.current?.close()
    setSelectedPlug('')
    connection.current = new EnigmaRoom(setup, setRoom, () => setDraft(''))
  }
  function socket(letter: string) {
    if (locked) return
    if (setup.plugboard.split(' ').some((p) => p.includes(letter))) {
      configure({
        ...setup,
        plugboard: connectPlug(setup.plugboard, letter, letter),
      })
      return
    }
    if (!selectedPlug) {
      setSelectedPlug(letter)
      return
    }
    if (selectedPlug === letter) {
      setSelectedPlug('')
      return
    }
    configure({
      ...setup,
      plugboard: connectPlug(setup.plugboard, selectedPlug, letter),
    })
  }
  return (
    <main
      ref={workspaceRef}
      className="enigma-workspace"
      data-expanded={expanded}
      data-panel={panel}
    >
      <div className="enigma-workspace-header">
        <div>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <button
          ref={fullscreenToggleRef}
          type="button"
          className="enigma-workspace-toggle"
          aria-pressed={expanded}
          onClick={() => void toggleFullscreen()}
        >
          {expanded ? t.exitFullscreen : t.fullscreen}
        </button>
      </div>
      <div className="enigma-workspace-resources">
        <details className="enigma-workspace-guide">
          <summary>{t.guide}</summary>
          <div>
            <p>{t.help}</p>
            <p>{t.warning}</p>
          </div>
        </details>
        <a
          href="https://www.cryptomuseum.com/crypto/enigma/working.htm"
          target="_blank"
          rel="noopener noreferrer"
          className="enigma-learning-link"
        >
          {t.learn}
        </a>
      </div>
      <div
        className="enigma-panel-switch"
        role="group"
        aria-label={
          language === 'tr' ? 'Çalışma alanı panelleri' : 'Workspace panels'
        }
      >
        <button
          type="button"
          aria-label={t.machine}
          aria-pressed={panel === 'machine'}
          onClick={() => setPanel('machine')}
        >
          {t.machine}
        </button>
        <button
          type="button"
          aria-label={t.chat}
          aria-pressed={panel === 'chat'}
          onClick={() => {
            followTranscript.current = true
            setPanel('chat')
          }}
        >
          {t.chat}
          <span aria-hidden="true"> {room.messages.length || ''}</span>
        </button>
      </div>
      <div className="enigma-workspace-panels">
        <div className="enigma-machine-pane" data-testid="enigma-machine-pane">
          <EnigmaMachine
            language={language}
            setup={setup}
            positions={result.positions}
            lamp={result.lamp}
            input={result.normalized.match(/[A-Z](?=[^A-Z]*$)/)?.[0] ?? ''}
            disabled={room.pending || draft.length >= 2000}
            settingsLocked={locked}
            selectedPlug={selectedPlug}
            draft={draft}
            output={result.text}
            connectionStatus={room.status}
            sending={room.pending}
            onKey={(c) => edit(draft + c)}
            onRotor={(i, d) =>
              configure({
                ...setup,
                positions: turnLetter(setup.positions, i, d),
              })
            }
            onRing={(i, d) =>
              configure({ ...setup, rings: turnLetter(setup.rings, i, d) })
            }
            onCartridge={(i) => configure(changeRotor(setup, i))}
            onPlug={socket}
            onConnect={toggleConnection}
            onBackspace={() => edit(draft.slice(0, -1))}
            onClear={() => edit('')}
            onReset={() => configure(defaultSetup)}
            onSend={() => {
              if (/[A-Z0-9]/.test(result.text))
                connection.current?.send(result.text)
            }}
            onType={edit}
          />
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-lemon p-3 font-bold">
              {draft.length >= 2000 ? t.limit : t.bad}
            </p>
          )}
        </div>
        <section aria-label={t.room} className="enigma-chat-pane">
          <div className="enigma-chat-header">
            <h2 className="text-xl font-black">{t.room}</h2>
            <p role="status" className="mt-2 text-sm font-bold">
              {t[room.status]}
              {connected && ` · ${room.count} ${t.members}`}
              {room.pending && ` · ${t.sent}`}
            </p>
          </div>
          <div
            className="enigma-transcript"
            ref={transcript}
            onScroll={(event) => {
              const element = event.currentTarget
              followTranscript.current =
                element.scrollHeight -
                  element.scrollTop -
                  element.clientHeight <
                40
            }}
            role="log"
            aria-label={t.room}
            aria-live="polite"
            aria-relevant="additions"
          >
            {room.messages.length === 0 ? (
              <p className="py-6 text-sm text-ink/60">{t.empty}</p>
            ) : (
              room.messages.map((message) => (
                <article
                  key={message.sender + message.id}
                  className={`enigma-chat-message ${message.mine ? 'enigma-chat-mine' : ''}`}
                >
                  <p className="text-xs font-black text-ink/60">
                    {message.mine
                      ? t.you
                      : `${t.operator} ${message.sender.slice(0, 6)}`}
                  </p>
                  <p className="mt-1 break-words whitespace-pre-wrap">
                    {message.text}
                  </p>
                  <details className="mt-2 text-xs text-ink/55">
                    <summary>
                      {language === 'tr'
                        ? 'Şifreli iletim'
                        : 'Ciphertext transmission'}
                    </summary>
                    <p className="mt-1 font-mono break-words">
                      {message.ciphertext}
                    </p>
                  </details>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
