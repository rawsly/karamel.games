import { useEffect, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import { Karamel } from '../../ui/Karamel'
import {
  DRAWING_CATEGORIES,
  type RoomSettings,
} from '../../../server/drawingSettings'
import { drawingCopy } from './copy'
import { PublicStudios } from './PublicStudios'

export type StudioSettings = RoomSettings & {
  language: Language
  target: number
}
export function DrawingLobbyEntry({
  language,
  name,
  onName,
  settings,
  onSettings,
  joining,
  loading,
  hasRoom,
  onSubmit,
  onFresh,
  onPick,
}: {
  language: Language
  name: string
  onName: (name: string) => void
  settings: StudioSettings
  onSettings: (settings: StudioSettings) => void
  joining: boolean
  loading: boolean
  hasRoom: boolean
  onSubmit: () => void
  onFresh: () => void
  onPick: (room: string) => void
}) {
  const c = drawingCopy[language],
    heading = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(1)
  useEffect(() => {
    if (step > 1) heading.current?.focus()
  }, [step])
  const update = (patch: Partial<StudioSettings>) =>
    onSettings({ ...settings, ...patch })
  return (
    <>
      <section className="pp-entry">
        <div className="pp-welcome">
          <span className="pp-sticker" aria-hidden="true">
            ✦
          </span>
          <Karamel className="pp-welcome-cat" />
          <h2>{c.lobby}</h2>
          <p>{c.waiting}</p>
        </div>
        <form
          className="pp-panel pp-entry-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (joining || step === 3) onSubmit()
            else setStep(step + 1)
          }}
        >
          {!joining && (
            <ol className="pp-steps" aria-label={c.setupRoom}>
              {[c.setupRoom, c.setupLanguage, c.setupTheme].map((label, i) => (
                <li
                  key={label}
                  aria-current={step === i + 1 ? 'step' : undefined}
                >
                  <span>{i + 1}</span>
                  {label}
                </li>
              ))}
            </ol>
          )}
          <h2 ref={heading} tabIndex={-1} className="pp-step-title">
            {joining
              ? c.join
              : step === 1
                ? c.setupRoom
                : step === 2
                  ? c.setupLanguage
                  : c.setupTheme}
          </h2>
          {(joining || step === 1) && (
            <>
              <label htmlFor="pp-name">{c.name}</label>
              <input
                id="pp-name"
                autoComplete="off"
                maxLength={20}
                required
                value={name}
                onChange={(e) => onName(e.target.value)}
              />
            </>
          )}
          {!joining && step === 1 && (
            <>
              <div className="pp-setup-grid">
                <div>
                  <label htmlFor="pp-player-limit">{c.playerLimit}</label>
                  <select
                    id="pp-player-limit"
                    value={settings.maxPlayers}
                    onChange={(e) =>
                      update({ maxPlayers: Number(e.target.value) })
                    }
                  >
                    {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pp-target">{c.target}</label>
                  <select
                    id="pp-target"
                    value={settings.target}
                    onChange={(e) => update({ target: Number(e.target.value) })}
                  >
                    {[100, 500, 1000, 1500, 2000, 3000, 5000].map((n) => (
                      <option key={n} value={n}>
                        {n} {c.score}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="pp-public-toggle">
                <input
                  type="checkbox"
                  checked={settings.visibility === 'public'}
                  onChange={(e) =>
                    update({
                      visibility: e.target.checked ? 'public' : 'private',
                    })
                  }
                />
                {c.publicStudio}
              </label>
              <p className="pp-small">{c.visibilityHelp}</p>
            </>
          )}
          {!joining && step === 2 && (
            <>
              <label htmlFor="pp-word-language">{c.setupLanguage}</label>
              <select
                id="pp-word-language"
                value={settings.language}
                onChange={(e) =>
                  update({ language: e.target.value as Language })
                }
              >
                <option value="en">English</option>
                <option value="tr">Türkçe</option>
              </select>
              <p className="pp-small">{c.languageHelp}</p>
            </>
          )}
          {!joining && step === 3 && (
            <>
              <fieldset className="pp-theme-grid">
                <legend className="sr-only">{c.setupTheme}</legend>
                {DRAWING_CATEGORIES.map((category) => (
                  <label key={category.id} className="pp-theme-card">
                    <input
                      className="pp-theme-radio"
                      type="radio"
                      name="pp-category"
                      checked={settings.category === category.id}
                      onChange={() => update({ category: category.id })}
                    />
                    <span aria-hidden="true">{category.symbol}</span>
                    <strong>{category[language]}</strong>
                  </label>
                ))}
              </fieldset>
              <p className="pp-small">{c.themeHelp}</p>
              <p className="pp-setup-summary">
                {settings.maxPlayers} 🐾 · {settings.target} {c.score} ·{' '}
                {settings.visibility === 'public'
                  ? c.publicStudio
                  : c.privateStudio}{' '}
                · {settings.language === 'tr' ? 'Türkçe' : 'English'}
              </p>
            </>
          )}
          <div className="pp-wizard-actions">
            {!joining && step > 1 && (
              <button
                type="button"
                className="pp-button pp-secondary"
                disabled={loading}
                onClick={() => setStep(step - 1)}
              >
                {c.back}
              </button>
            )}
            <button className="pp-button" disabled={loading || !name.trim()}>
              {loading
                ? c.connecting
                : joining
                  ? c.join
                  : step === 1
                    ? c.nextLanguage
                    : step === 2
                      ? c.nextTheme
                      : c.create}
            </button>
          </div>
          {hasRoom && (
            <button
              type="button"
              className="pp-link"
              onClick={() => {
                setStep(1)
                onFresh()
              }}
            >
              {c.fresh}
            </button>
          )}
        </form>
      </section>
      {!joining && <PublicStudios language={language} onPick={onPick} />}
    </>
  )
}
