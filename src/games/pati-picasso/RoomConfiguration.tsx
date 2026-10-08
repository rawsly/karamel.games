import { useId, useSyncExternalStore } from 'react'
import type { DrawingState } from '../../../server/drawingGame'
import { DRAWING_CATEGORIES } from '../../../server/drawingSettings'
import type { Language } from '../../i18n/language'
import { drawingCopy } from './copy'

const mobileQuery = '(max-width: 640px)'
function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia?.(mobileQuery)
  media?.addEventListener('change', onChange)
  return () => media?.removeEventListener('change', onChange)
}
function isMobileViewport() {
  return window.matchMedia?.(mobileQuery).matches ?? false
}

export function RoomConfiguration({
  state,
  language,
}: {
  state: Pick<
    DrawingState,
    'visibility' | 'language' | 'category' | 'maxPlayers' | 'target'
  >
  language: Language
}) {
  const headingId = useId()
  const mobile = useSyncExternalStore(
    subscribeToViewport,
    isMobileViewport,
    () => false,
  )
  const c = drawingCopy[language]
  return (
    <section className="pp-panel pp-configuration" aria-labelledby={headingId}>
      <details open={!mobile}>
        <summary id={headingId}>{c.roomConfiguration}</summary>
        <dl>
          <div>
            <dt>{c.visibility}</dt>
            <dd>
              {state.visibility === 'public' ? c.publicStudio : c.privateStudio}
            </dd>
          </div>
          <div>
            <dt>{c.setupLanguage}</dt>
            <dd>{state.language === 'tr' ? 'Türkçe' : 'English'}</dd>
          </div>
          <div>
            <dt>{c.setupTheme}</dt>
            <dd>
              {
                DRAWING_CATEGORIES.find(
                  (category) => category.id === state.category,
                )?.[language]
              }
            </dd>
          </div>
          <div>
            <dt>{c.playerLimit}</dt>
            <dd>{state.maxPlayers}</dd>
          </div>
          <div>
            <dt>{c.target}</dt>
            <dd>{state.target}</dd>
          </div>
        </dl>
      </details>
    </section>
  )
}
