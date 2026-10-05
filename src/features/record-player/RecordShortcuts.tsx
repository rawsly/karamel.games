import type { Language } from '../../i18n/language'
import { recordCopy } from './recordCopy'

export function RecordShortcuts({
  language,
}: Readonly<{ language: Language }>) {
  const copy = recordCopy[language]
  const shortcuts = [
    ['Space', copy.shortcutPlayback],
    ['← →', copy.shortcutRecords],
    ['↑ ↓', copy.shortcutVolume],
    ['/', copy.shortcutSearch],
    ['Esc', copy.back],
  ]
  return (
    <section className="record-shortcuts" aria-label={copy.shortcuts}>
      <h3>{copy.shortcuts}</h3>
      <dl>
        {shortcuts.map(([key, action]) => (
          <div key={key}>
            <dt>
              <kbd>{key}</kbd>
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
