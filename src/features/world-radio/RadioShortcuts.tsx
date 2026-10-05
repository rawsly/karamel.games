import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'

export function RadioShortcuts({
  language,
  compact = false,
}: Readonly<{ language: Language; compact?: boolean }>) {
  const copy = translations[language].worldRadio
  const actions = [
    ['Space', copy.shortcutPlayback],
    ['← →', copy.shortcutStations],
    ['/', copy.shortcutSearch],
    ['↑ ↓', copy.shortcutVolume],
  ]
  return (
    <section
      aria-label={copy.shortcutHeading}
      className={
        compact
          ? 'mt-3 lg:hidden'
          : 'mt-3 hidden rounded-2xl border border-caramel/40 bg-[#0b1230]/95 p-3 shadow-lg lg:block'
      }
    >
      <h2 className="mb-2 text-xs font-black tracking-wider text-caramel-light uppercase">
        {copy.shortcutHeading}
      </h2>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs font-bold text-white">
        {actions.map(([key, action]) => (
          <div key={key} className="flex items-center gap-2">
            <dt>
              <kbd className="inline-flex min-w-10 justify-center rounded-md border border-caramel/60 bg-caramel/15 px-1.5 py-1 font-sans font-black text-caramel-light shadow-[0_2px_0_rgba(245,166,35,0.3)]">
                {key}
              </kbd>
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
