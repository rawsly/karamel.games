import type { Language } from '../../i18n/language'
import {
  DRAWING_ROUND_MS,
  DRAWING_HELP_DELAY_MS,
} from '../../../server/drawingSettings'
import { drawingCopy } from './copy'

export function LetterHelp({
  language,
  mine,
  active,
  used,
  seconds,
  onHelp,
}: {
  language: Language
  mine: boolean
  active: boolean
  used: boolean
  seconds: number
  onHelp: () => void
}) {
  const c = drawingCopy[language]
  const wait = Math.max(
    0,
    seconds - (DRAWING_ROUND_MS - DRAWING_HELP_DELAY_MS) / 1000,
  )
  if (!mine && !used) return null
  return (
    <div className="pp-letter-help">
      {mine && (
        <>
          <button
            type="button"
            className="pp-button pp-secondary"
            disabled={!active || used || wait > 0 || seconds <= 0}
            onClick={onHelp}
          >
            {used ? c.helpUsed : c.helpLetter}
          </button>
          {!used && wait > 0 && (
            <p>{c.helpWait.replace('{seconds}', String(wait))}</p>
          )}
          {!used && <p className="pp-help-cost">{c.helpCost}</p>}
        </>
      )}
      {used && <p role="status">{c.helpStatus}</p>}
    </div>
  )
}
