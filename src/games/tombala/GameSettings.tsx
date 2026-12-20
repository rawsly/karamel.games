import { useRef } from 'react'
import { DRAW_SECONDS, type RoomRules } from '../../shared/tombala'

export function GameSettings({
  tr,
  rules,
  editable,
  enabled,
  toggle,
  update,
}: {
  tr: boolean
  rules: RoomRules
  editable: boolean
  enabled: boolean
  toggle: (enabled: boolean) => void
  update: <K extends keyof RoomRules>(key: K, enabled: RoomRules[K]) => void
}) {
  const panel = useRef<HTMLDialogElement>(null)
  const title = tr ? 'Oyun ayarları' : 'Game settings'
  const labels = {
    autoDraw: tr ? 'Otomatik sayı çekme' : 'Automatic draws',
    rotate: tr ? 'Her tur sayı çeken değişsin' : 'Rotate caller each round',
    autoPick: tr ? 'Otomatik kart seçimi' : 'Automatic card selection',
    autoMark: tr ? 'Otomatik işaretleme' : 'Automatic marking',
  }
  return (
    <>
      <button
        className="tb-panel-toggle tb-settings-trigger"
        aria-label={title}
        title={title}
        type="button"
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
      >
        <span aria-hidden="true">⚙ </span>
        <span>{title}</span>
      </button>
      <dialog className="tb-settings" ref={panel} aria-label={title}>
        <fieldset disabled={!editable}>
          <legend>{tr ? 'Oda kuralları' : 'Room rules'}</legend>
          {(['rotate', 'autoPick', 'autoMark', 'autoDraw'] as const).map(
            (key) => (
              <label key={key}>
                <input
                  type="checkbox"
                  disabled={key === 'rotate' && rules.autoDraw}
                  checked={rules[key]}
                  onChange={(e) => update(key, e.target.checked)}
                />
                {labels[key]}
              </label>
            ),
          )}
          {rules.autoDraw && (
            <>
              <label>
                {tr ? 'Çekiliş aralığı' : 'Draw interval'}
                <select
                  className="rounded-lg border p-1"
                  value={rules.drawSeconds}
                  onChange={(e) =>
                    update('drawSeconds', Number(e.target.value))
                  }
                >
                  {DRAW_SECONDS.map((n) => (
                    <option key={n} value={n}>
                      {n} {tr ? 'saniye' : 'seconds'}
                    </option>
                  ))}
                </select>
              </label>
              <small>
                {tr
                  ? 'Karıştırma süreye dahildir. Otomatik çekilişte sıra değişmez.'
                  : 'Includes mixing time. Caller rotation is inactive during automatic draws.'}
              </small>
            </>
          )}
          {!editable && (
            <small>
              {tr
                ? 'Kuralları yalnızca oda sahibi maçtan önce değiştirebilir.'
                : 'Only the host can change rules before a match.'}
            </small>
          )}
        </fieldset>
        <fieldset>
          <legend>{tr ? 'Kişisel ayarlar' : 'Personal settings'}</legend>
          <label>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => toggle(e.target.checked)}
            />
            {tr ? 'Oyun sesleri' : 'Game sounds'}
          </label>
        </fieldset>
        <button type="button" onClick={() => panel.current?.close()}>
          {tr ? 'Tamam' : 'Done'}
        </button>
      </dialog>
    </>
  )
}
