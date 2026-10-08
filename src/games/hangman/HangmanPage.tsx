import { useSearchParams } from 'react-router-dom'
import { OnlineHangmanPage } from './OnlineHangmanPage'
import { onlineHangmanCopy } from './onlineCopy'
import { HangmanDrawing } from './HangmanDrawing'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import {
  alphabet,
  createRound,
  guessLetter,
  MAX_MISTAKES,
  mistakes,
  pickWord,
  roundStatus,
} from './hangman'
import { hangmanCopy } from './copy'
import './hangman.css'
function HangmanRound({ language }: Readonly<{ language: Language }>) {
  const copy = hangmanCopy[language]
  const [entry, setEntry] = useState(() => pickWord(language))
  const [round, setRound] = useState(() => createRound(entry.word))
  const status = roundStatus(round)
  const wrong = mistakes(round)
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target
      if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.repeat ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)))
      )
        return
      if (!alphabet(language).includes(event.key.toLocaleUpperCase(language)))
        return
      event.preventDefault()
      setRound((current) => guessLetter(current, event.key, language))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [language])
  const displayed = [...round.word].map((l) =>
    status === 'lost' || round.guesses.includes(l) ? l : '_',
  )
  function replay() {
    const next = pickWord(language, entry.word)
    setEntry(next)
    setRound(createRound(next.word))
  }
  return (
    <main className="hangman-page">
      <Link to="/" className="hangman-back">
        ← {copy.back}
      </Link>
      <Link to="/hangman?mode=online" className="hangman-replay inline-flex">
        {onlineHangmanCopy[language].online}
      </Link>
      <header className="hangman-heading">
        <p>{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <section className="hangman-board" aria-label={copy.title}>
        <div className="hangman-sketch">
          <HangmanDrawing count={wrong} />
          <p>
            {wrong} / {MAX_MISTAKES}
          </p>
        </div>
        <div className="hangman-play">
          <p className="hangman-category">
            {copy.category}: {entry.category}
          </p>
          <div
            className="hangman-word"
            role="group"
            aria-label={`${copy.word}: ${displayed.map((l) => (l === '_' ? copy.unknown : l)).join(' ')}`}
          >
            {displayed.map((letter, index) => (
              <span
                aria-hidden="true"
                key={index}
                className={
                  status === 'lost' && !round.guesses.includes(letter)
                    ? 'hangman-missed'
                    : ''
                }
              >
                {letter === '_' ? ' ' : letter}
              </span>
            ))}
          </div>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="hangman-status"
          >
            {status === 'won'
              ? copy.won
              : status === 'lost'
                ? `${copy.lost} ${round.word}.`
                : `${MAX_MISTAKES - wrong} ${copy.remaining}`}
          </p>
          <div
            className="hangman-keyboard"
            role="group"
            aria-label={copy.alphabet}
          >
            {alphabet(language).map((letter) => {
              const used = round.guesses.includes(letter)
              const result = round.word.includes(letter)
                ? copy.correct
                : copy.wrong
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={used || status !== 'playing'}
                  aria-label={letter}
                  title={used ? `${letter}: ${result}` : letter}
                  className={
                    used
                      ? round.word.includes(letter)
                        ? 'is-correct'
                        : 'is-wrong'
                      : ''
                  }
                  onClick={() =>
                    setRound((current) =>
                      guessLetter(current, letter, language),
                    )
                  }
                >
                  {letter}
                  {used && (
                    <span aria-hidden="true">
                      {round.word.includes(letter) ? '✓' : '×'}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <button type="button" className="hangman-replay" onClick={replay}>
            {copy.newWord} <span aria-hidden="true">↻</span>
          </button>
        </div>
      </section>
      <p className="hangman-help">{copy.help}</p>
    </main>
  )
}
export function HangmanPage({ language }: Readonly<{ language: Language }>) {
  const [params] = useSearchParams()
  if (params.has('room') || params.get('mode') === 'online')
    return <OnlineHangmanPage language={language} />
  return <HangmanRound key={language} language={language} />
}
