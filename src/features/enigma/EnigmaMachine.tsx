import { useState, type KeyboardEvent } from 'react'
import type { Language } from '../../i18n/language'
import { alphabet, type Setup } from './enigma'
import type { RoomState } from './enigmaRoom'

const rows = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML']
const words = {
  en: {
    name: 'Interactive Enigma machine',
    perspective: 'Perspective view',
    overhead: 'Overhead view',
    hint: 'Click a cartridge to change it. Turn window arrows and ring collars. Join two sockets to wire a cable. Focus the machine to type on your keyboard; Enter sends, Backspace erases.',
    rotors: 'Rotor assembly',
    lamps: 'Lampboard',
    keyboard: 'Keyboard',
    plugs: 'Plugboard',
    plugHint:
      'Select two free sockets to connect. Select a wired socket to unplug. Maximum 10 cables.',
    selected: 'Selected socket',
    limit: 'All 10 cables are connected.',
    advance: [
      'Advance left starting rotor',
      'Advance middle starting rotor',
      'Advance right starting rotor',
    ],
    back: [
      'Reverse left starting rotor',
      'Reverse middle starting rotor',
      'Reverse right starting rotor',
    ],
    cartridge: [
      'Change left rotor',
      'Change middle rotor',
      'Change right rotor',
    ],
    ringUp: ['Advance left ring', 'Advance middle ring', 'Advance right ring'],
    ringDown: [
      'Reverse left ring',
      'Reverse middle ring',
      'Reverse right ring',
    ],
    ring: 'Ring',
    start: 'Start',
    signal: 'Last signal',
    idle: 'Ready to transmit',
    connect: 'Connect',
    leave: 'Leave room',
    cancel: 'Cancel connection',
    retry: 'Reconnect',
    reset: 'Reset machine',
    space: 'Space',
    erase: 'Backspace',
    clear: 'Clear message',
    send: 'Transmit',
    draft: 'Message tape',
    output: 'Cipher tape',
    empty: 'Use the machine keys or focus this machine and type.',
    socket: 'Plugboard socket',
    setupLocked: 'Setup locked to this room. Leave to reconfigure.',
    connecting: 'Connecting…',
  },
  tr: {
    name: 'Etkileşimli Enigma makinesi',
    perspective: 'Perspektif görünüm',
    overhead: 'Üstten görünüm',
    hint: 'Rotoru değiştirmek için kartuşa tıklayın. Konum oklarını ve halka düğmelerini çevirin. Kablo için iki soketi seçin. Makineye odaklanıp klavyenizle yazabilirsiniz; Enter gönderir, Backspace siler.',
    rotors: 'Rotor grubu',
    lamps: 'Lamba paneli',
    keyboard: 'Klavye',
    plugs: 'Fiş Paneli',
    plugHint:
      'Bağlamak için iki boş soketi seçin. Çıkarmak için bağlı soketi seçin. En fazla 10 kablo.',
    selected: 'Seçili soket',
    limit: '10 kablonun tamamı bağlı.',
    advance: [
      'Sol başlangıç rotorunu ilerlet',
      'Orta başlangıç rotorunu ilerlet',
      'Sağ başlangıç rotorunu ilerlet',
    ],
    back: [
      'Sol başlangıç rotorunu geri al',
      'Orta başlangıç rotorunu geri al',
      'Sağ başlangıç rotorunu geri al',
    ],
    cartridge: [
      'Sol rotoru değiştir',
      'Orta rotoru değiştir',
      'Sağ rotoru değiştir',
    ],
    ringUp: [
      'Sol halkayı ilerlet',
      'Orta halkayı ilerlet',
      'Sağ halkayı ilerlet',
    ],
    ringDown: [
      'Sol halkayı geri al',
      'Orta halkayı geri al',
      'Sağ halkayı geri al',
    ],
    ring: 'Halka',
    start: 'Başlangıç',
    signal: 'Son sinyal',
    idle: 'İletime hazır',
    connect: 'Bağlan',
    leave: 'Odadan ayrıl',
    cancel: 'Bağlantıyı iptal et',
    retry: 'Yeniden bağlan',
    reset: 'Makineyi sıfırla',
    space: 'Boşluk',
    erase: 'Geri sil',
    clear: 'Mesajı temizle',
    send: 'İlet',
    draft: 'Mesaj şeridi',
    output: 'Şifre şeridi',
    empty: 'Makinenin tuşlarını kullanın veya makineye odaklanıp yazın.',
    socket: 'Fiş paneli soketi',
    setupLocked: 'Ayarlar bu odaya kilitli. Değiştirmek için ayrılın.',
    connecting: 'Bağlanıyor…',
  },
}
function CableDrawing({
  pairs,
  columns,
}: {
  pairs: string[]
  columns: number
}) {
  const height = Math.ceil(26 / columns) * 56
  return (
    <svg
      className={`enigma-cables enigma-cables-${columns}`}
      viewBox={`0 0 ${columns * 44} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {pairs.map((p, i) => {
        const a = alphabet.indexOf(p[0]),
          b = alphabet.indexOf(p[1])
        const ax = ((a % columns) + 0.5) * 44,
          bx = ((b % columns) + 0.5) * 44,
          ay = Math.floor(a / columns) * 56 + 32,
          by = Math.floor(b / columns) * 56 + 32
        return (
          <path
            key={p}
            d={`M ${ax} ${ay} C ${ax} ${ay + 30}, ${bx} ${by + 30}, ${bx} ${by}`}
            stroke={['#d7aa60', '#788c79', '#b17760'][i % 3]}
          />
        )
      })}
    </svg>
  )
}
export function EnigmaMachine(
  props: Readonly<{
    language: Language
    setup: Setup
    positions: string
    lamp: string
    input: string
    disabled: boolean
    settingsLocked: boolean
    selectedPlug: string
    draft: string
    output: string
    connectionStatus: RoomState['status']
    sending: boolean
    onKey: (letter: string) => void
    onRotor: (index: number, direction: number) => void
    onRing: (index: number, direction: number) => void
    onCartridge: (index: number) => void
    onPlug: (letter: string) => void
    onConnect: () => void
    onBackspace: () => void
    onClear: () => void
    onReset: () => void
    onSend: () => void
    onType: (value: string) => void
  }>,
) {
  const {
    language,
    setup,
    positions,
    lamp,
    input,
    disabled,
    settingsLocked,
    selectedPlug,
    draft,
    output,
    connectionStatus,
    sending,
    onKey,
    onRotor,
    onRing,
    onCartridge,
    onPlug,
    onConnect,
    onBackspace,
    onClear,
    onReset,
    onSend,
    onType,
  } = props
  const t = words[language]
  const [view, setView] = useState('perspective')
  const pairs = setup.plugboard.split(' ').filter(Boolean)
  function type(event: KeyboardEvent<HTMLElement>) {
    if (
      event.target !== event.currentTarget ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      sending
    )
      return
    if (event.key === 'Enter') {
      event.preventDefault()
      onSend()
    } else if (event.key === 'Backspace') {
      event.preventDefault()
      onBackspace()
    } else if (event.key.length === 1) {
      event.preventDefault()
      onKey(event.key)
    }
  }
  return (
    <section
      className="enigma-exhibit"
      aria-label={t.name}
      data-view={view}
      tabIndex={0}
      onKeyDown={type}
      onPaste={(event) => {
        if (event.target === event.currentTarget && !sending) {
          event.preventDefault()
          onType(draft + event.clipboardData.getData('text/plain'))
        }
      }}
    >
      <div className="enigma-exhibit-toolbar">
        <span>
          ENIGMA I <span className="enigma-model-tag">B · LIVE FREQUENCY</span>
        </span>
        <button
          type="button"
          aria-pressed={view === 'overhead'}
          onClick={() =>
            setView(view === 'perspective' ? 'overhead' : 'perspective')
          }
        >
          {view === 'perspective' ? t.overhead : t.perspective}
        </button>
      </div>
      <p className="enigma-exhibit-hint" id="machine-instructions">
        {t.hint}
      </p>
      <div className="enigma-stage">
        <div className="enigma-case">
          <div className="enigma-lid" aria-hidden="true">
            <div className="enigma-lid-inner">
              <span className="enigma-maker">ENIGMA</span>
              <span className="enigma-instruction-plate">
                CHIFFRIERMASCHINE
                <br />I · II · III · IV · V<br />
                ABCDEFGHIJKLMNOPQRSTUVWXYZ
              </span>
              <span className="enigma-lid-brace" />
            </div>
          </div>
          <div className="enigma-hinges" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="enigma-deck">
            <i className="enigma-screw enigma-screw-left" aria-hidden="true" />
            <i className="enigma-screw enigma-screw-right" aria-hidden="true" />
            <div
              className="enigma-rotor-assembly"
              role="group"
              aria-label={t.rotors}
            >
              {[...positions].map((p, i) => (
                <div className="enigma-rotor" key={i}>
                  <button
                    type="button"
                    className="enigma-cartridge"
                    aria-label={t.cartridge[i]}
                    disabled={settingsLocked}
                    onClick={() => onCartridge(i)}
                  >
                    {setup.rotors[i]} ↻
                  </button>
                  <button
                    type="button"
                    aria-label={t.advance[i]}
                    disabled={settingsLocked}
                    onClick={() => onRotor(i, 1)}
                  >
                    ▴
                  </button>
                  <div className="enigma-wheel">
                    <span
                      className="enigma-window"
                      data-testid={`machine-rotor-${i}`}
                    >
                      <span key={p}>{p}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={t.back[i]}
                    disabled={settingsLocked}
                    onClick={() => onRotor(i, -1)}
                  >
                    ▾
                  </button>
                  <small
                    className="enigma-start"
                    data-testid={`machine-start-${i}`}
                  >
                    {t.start} {setup.positions[i]}
                  </small>
                  <div className="enigma-ring-collar">
                    <span>{t.ring}</span>
                    <div>
                      <button
                        type="button"
                        aria-label={t.ringDown[i]}
                        disabled={settingsLocked}
                        onClick={() => onRing(i, -1)}
                      >
                        −
                      </button>
                      <b data-testid={`machine-ring-${i}`}>{setup.rings[i]}</b>
                      <button
                        type="button"
                        aria-label={t.ringUp[i]}
                        disabled={settingsLocked}
                        onClick={() => onRing(i, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="enigma-divider">
              <span>{t.lamps}</span>
            </div>
            <div className="enigma-lamps" role="group" aria-label={t.lamps}>
              {rows.map((row) => (
                <div className="enigma-letter-row" key={row}>
                  {[...row].map((c) => (
                    <span
                      className="enigma-lamp"
                      data-lit={lamp === c}
                      data-testid={`machine-lamp-${c}`}
                      key={c}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="enigma-divider">
              <span>{t.keyboard}</span>
            </div>
            <div className="enigma-keys" role="group" aria-label={t.keyboard}>
              {rows.map((row) => (
                <div className="enigma-letter-row" key={row}>
                  {[...row].map((c) => (
                    <button
                      type="button"
                      className="enigma-key"
                      key={c}
                      aria-label={`${t.keyboard}: ${c}`}
                      data-pressed={input === c}
                      disabled={disabled}
                      onClick={() => onKey(c)}
                    >
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <div className="enigma-machine-actions">
              <button
                type="button"
                onClick={() => onKey(' ')}
                disabled={disabled}
              >
                {t.space}
              </button>
              <button
                type="button"
                onClick={onBackspace}
                disabled={sending || !draft}
              >
                {t.erase}
              </button>
              <button
                type="button"
                onClick={onClear}
                disabled={sending || !draft}
              >
                {t.clear}
              </button>
            </div>
            <div className="enigma-paper" aria-label={t.draft}>
              <span>{t.draft}</span>
              <p data-testid="machine-draft">{draft}</p>
              {!draft && <small>{t.empty}</small>}
              <span>{t.output}</span>
              <p data-testid="machine-output">{output}</p>
            </div>
            <div className="enigma-machine-actions">
              <button
                type="button"
                className="enigma-connect-switch"
                onClick={onConnect}
                aria-pressed={connectionStatus === 'connected'}
              >
                {connectionStatus === 'connected'
                  ? t.leave
                  : connectionStatus === 'connecting'
                    ? t.cancel
                    : connectionStatus === 'failed' ||
                        connectionStatus === 'full'
                      ? t.retry
                      : t.connect}
              </button>
              <button
                type="button"
                className="enigma-send"
                disabled={
                  connectionStatus !== 'connected' ||
                  sending ||
                  !/[A-Z0-9]/.test(output)
                }
                onClick={onSend}
              >
                {t.send} ↗
              </button>
              <button type="button" disabled={settingsLocked} onClick={onReset}>
                {t.reset}
              </button>
            </div>
            {settingsLocked && (
              <p className="enigma-lock-hint">
                {connectionStatus === 'connecting'
                  ? t.connecting
                  : t.setupLocked}
              </p>
            )}
            <div className="enigma-serial" aria-hidden="true">
              Nr. K 0004 <span>●</span> KARAMEL WERKSTATT
            </div>
          </div>
          <div className="enigma-front">
            <div className="enigma-plug-title">
              {t.plugs} · {pairs.length}/10
            </div>
            <p className="enigma-plug-help">{t.plugHint}</p>
            <div className="enigma-plugboard" role="group" aria-label={t.plugs}>
              <div className="enigma-sockets">
                {[...alphabet].map((c) => (
                  <button
                    type="button"
                    key={c}
                    aria-label={`${t.socket} ${c}`}
                    aria-pressed={selectedPlug === c}
                    data-connected={pairs.some((p) => p.includes(c))}
                    disabled={
                      settingsLocked ||
                      (pairs.length === 10 && !pairs.some((p) => p.includes(c)))
                    }
                    onClick={() => onPlug(c)}
                  >
                    {c}
                    <i />
                  </button>
                ))}
              </div>
              <CableDrawing pairs={pairs} columns={13} />
              <CableDrawing pairs={pairs} columns={4} />
            </div>
            <p className="enigma-plug-help" role="status">
              {selectedPlug
                ? `${t.selected}: ${selectedPlug}`
                : pairs.length === 10
                  ? t.limit
                  : ' '}
            </p>
            <div className="enigma-latch" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="enigma-signal" aria-live="polite">
        {lamp
          ? `${t.signal}: ${input || '—'} → ${lamp} · ${positions}`
          : t.idle}
      </div>
    </section>
  )
}
