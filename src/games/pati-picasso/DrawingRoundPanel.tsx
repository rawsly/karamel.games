import type { DrawingState } from '../../../server/drawingGame'
import { DRAWING_CATEGORIES } from '../../../server/drawingSettings'
import type { Language } from '../../i18n/language'
import { drawingCopy } from './copy'
import { LetterHelp } from './LetterHelp'

export function DrawingRoundPanel({
  state,
  you,
  active,
  seconds,
  language,
  onChoose,
  onStart,
  onHelp,
}: {
  state: DrawingState
  you: string
  active: boolean
  seconds: number
  language: Language
  onChoose: (word: string) => void
  onStart: () => void
  onHelp: () => void
}) {
  const c = drawingCopy[language],
    mine = state.drawer === you
  return (
    <div className="pp-round pp-panel">
      <p className="pp-room-theme">
        {
          DRAWING_CATEGORIES.find(
            (category) => category.id === state.category,
          )?.[language]
        }{' '}
        · {state.language === 'tr' ? 'Türkçe' : 'English'}
      </p>
      {state.phase === 'lobby' ? (
        <>
          <h2>{c.lobby}</h2>
          <p>{state.players.length < 2 ? c.waiting : c.hostWait}</p>
          {state.host === you && (
            <button
              className="pp-button"
              disabled={!active || state.players.length < 2}
              onClick={onStart}
            >
              {c.start}
            </button>
          )}
        </>
      ) : (
        <>
          <div className="pp-round-top">
            <span>
              {c.round} {state.round}
            </span>
            {state.deadline > 0 && (
              <span aria-label={`${seconds} ${c.seconds}`}>◷ {seconds}s</span>
            )}
          </div>
          {state.phase === 'choosing' ? (
            mine ? (
              <>
                <h2>{c.chooseWord}</h2>
                <div
                  className="pp-word-choices"
                  role="group"
                  aria-label={c.chooseWord}
                >
                  {state.choices.map((word) => (
                    <button
                      key={word}
                      className="pp-button"
                      disabled={!active}
                      onClick={() => onChoose(word)}
                    >
                      {word}
                    </button>
                  ))}
                </div>
                <p>{c.choiceHelp}</p>
              </>
            ) : (
              <p role="status">{c.choosing}</p>
            )
          ) : (
            <>
              {state.phase === 'finished' ? (
                <h2 aria-live="polite">
                  {state.finishReason === 'words'
                    ? c.wordBankDone
                    : `${state.winnerName} ${c.wins}`}
                </h2>
              ) : (
                <p>
                  {state.phase === 'reveal'
                    ? c.reveal
                    : mine
                      ? c.draw
                      : c.guessWord}
                </p>
              )}
              <strong data-testid="drawing-word" className="pp-word">
                {state.word ||
                  (state.phase === 'reveal' ? c.noWord : state.hint)}
              </strong>
              {state.phase === 'reveal' && <p role="status">{c.next}</p>}
              {state.finishReason === 'words' && <p>{c.wordBankHelp}</p>}
              {state.phase === 'finished' && state.host === you && (
                <button
                  className="pp-button"
                  disabled={!active || state.players.length < 2}
                  onClick={onStart}
                >
                  {c.rematch}
                </button>
              )}
            </>
          )}
        </>
      )}
      {state.phase === 'drawing' && (
        <LetterHelp
          language={language}
          mine={mine}
          active={active}
          used={state.helpUsed}
          seconds={seconds}
          onHelp={onHelp}
        />
      )}
    </div>
  )
}
