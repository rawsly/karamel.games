import { useState } from 'react'
import { Link } from 'react-router-dom'

import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import { enterPassword, startPasswordGame } from './passwordGame'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 focus-visible:ring-offset-4 focus-visible:ring-offset-cream'

function describeReveal(
  previousRuleCount: number,
  nextGame: ReturnType<typeof enterPassword>,
  copy: (typeof translations)[Language]['passwordGame'],
) {
  const newestRule = nextGame.rules.at(-1)

  if (!newestRule || nextGame.rules.length <= previousRuleCount) return null

  const difficultyAnnouncements = [
    previousRuleCount < 11 && nextGame.rules.length >= 11
      ? copy.difficultyUnlocked(copy.difficulties.mischief.name)
      : null,
    previousRuleCount < 21 && nextGame.rules.length >= 21
      ? copy.difficultyUnlocked(copy.difficulties.noMercy.name)
      : null,
  ].filter(Boolean)

  const ruleDescription = copy.rules[newestRule.number - 1]

  return [
    ...difficultyAnnouncements,
    copy.ruleRevealed(newestRule.number, ruleDescription),
  ].join(' ')
}

export function PasswordGamePage({
  language,
}: Readonly<{ language: Language }>) {
  const [game, setGame] = useState(startPasswordGame)
  const [announcement, setAnnouncement] = useState('')
  const newestRule = game.rules.at(-1)
  const copy = translations[language].passwordGame
  const difficulty = copy.difficulties[game.difficulty.id]

  function handlePasswordChange(password: string) {
    const nextGame = enterPassword(game, password)
    const nextAnnouncement = describeReveal(game.rules.length, nextGame, copy)

    setGame(nextGame)
    if (nextAnnouncement) setAnnouncement(nextAnnouncement)
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <Link
        to="/"
        className={`${focusRing} inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-black text-ink`}
      >
        <span aria-hidden="true">←</span>
        {copy.backToArcade}
      </Link>

      <section className="mt-5 rounded-[2.5rem] border-2 border-ink bg-white p-6 shadow-[7px_8px_0_#2d1b29] sm:p-10">
        <span className="inline-flex rotate-[-1deg] rounded-full border-2 border-ink bg-lemon px-4 py-2 text-xs font-black tracking-[0.18em] uppercase">
          {copy.badge}
        </span>
        <h1 className="mt-6 font-display text-5xl leading-[0.95] font-black tracking-[-0.04em] text-ink sm:text-7xl">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed font-medium text-ink/70">
          {copy.introduction}
        </p>

        <section className="mt-8 grid overflow-hidden rounded-3xl border-2 border-ink bg-mint shadow-[4px_5px_0_#2d1b29] sm:grid-cols-[1fr_11rem]">
          <div className="self-center p-5 sm:p-6">
            <p className="text-xs font-black tracking-[0.16em] text-violet uppercase">
              {copy.currentDifficulty}
            </p>
            <p className="mt-2 text-sm font-black text-ink/65">
              {copy.ruleProgress(newestRule?.number ?? 1, game.totalRuleCount)}
            </p>
            <h2 className="mt-1 font-display text-2xl font-black text-ink">
              {difficulty.name}
            </h2>
            <p className="mt-2 font-bold text-ink/70">{difficulty.message}</p>
          </div>
          <img
            src={game.difficulty.image}
            alt={difficulty.imageAlt}
            className="h-44 w-full border-t-2 border-ink object-cover sm:h-full sm:border-t-0 sm:border-l-2"
          />
        </section>

        <div className="mt-9 rounded-3xl border-2 border-ink bg-violet-soft p-5 sm:p-7">
          <label
            htmlFor="playful-password"
            className="block font-display text-xl font-black text-ink"
          >
            {copy.passwordLabel}
          </label>
          <input
            id="playful-password"
            type="text"
            value={game.password}
            onChange={(event) => handlePasswordChange(event.target.value)}
            aria-describedby="password-warning"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className={`${focusRing} mt-3 min-h-14 w-full rounded-2xl border-2 border-ink bg-white px-4 font-mono text-lg font-bold text-ink shadow-[3px_3px_0_#2d1b29]`}
          />
          <p
            id="password-warning"
            className="mt-3 text-sm leading-relaxed font-bold text-ink/70"
          >
            {copy.passwordWarning}
          </p>
        </div>

        {game.isComplete ? (
          <section
            aria-labelledby="password-accepted-heading"
            className="mt-8 grid overflow-hidden rounded-3xl border-2 border-ink bg-lemon shadow-[5px_6px_0_#2d1b29] sm:grid-cols-[1fr_13rem]"
          >
            <div className="self-center p-6 sm:p-8">
              <p className="text-sm font-black tracking-[0.16em] text-violet uppercase">
                {copy.completionKicker}
              </p>
              <h2
                id="password-accepted-heading"
                className="mt-2 font-display text-3xl font-black text-ink sm:text-4xl"
              >
                {copy.completionHeading}
              </h2>
              <p className="mt-3 font-bold text-ink/70">
                {copy.completionMessage}
              </p>
            </div>
            <img
              src="/karamel-password-champion.webp"
              alt={copy.completionImageAlt}
              className="h-56 w-full border-t-2 border-ink object-cover sm:h-full sm:border-t-0 sm:border-l-2"
            />
          </section>
        ) : null}

        <section className="mt-8" aria-labelledby="password-rules-heading">
          <h2
            id="password-rules-heading"
            className="font-display text-2xl font-black text-ink"
          >
            {copy.rulesHeading}
          </h2>
          <p role="status" aria-live="polite" className="sr-only">
            {announcement}
          </p>
          <ol aria-label={copy.rulesHeading} className="mt-4 grid gap-3">
            {[...game.rules].reverse().map((rule) => (
              <li
                key={rule.number}
                className={`rounded-2xl border-2 border-ink p-4 ${rule.passed ? 'bg-mint' : 'bg-white'}`}
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="text-xl">
                    {rule.passed ? '✓' : '○'}
                  </span>
                  <div>
                    <p className="font-black text-ink">
                      {copy.ruleLabel(rule.number)}
                    </p>
                    <p className="mt-1 font-medium text-ink/75">
                      {copy.rules[rule.number - 1]}
                    </p>
                    <p className="mt-2 text-sm font-black text-ink">
                      {rule.passed ? copy.passed : copy.notYet}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </section>
    </main>
  )
}
