import { HangmanDrawing } from './games/hangman/HangmanDrawing'
import { HangmanPage } from './games/hangman/HangmanPage'
import { hangmanCopy } from './games/hangman/copy'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'

import { EnigmaPage } from './features/enigma/EnigmaPage'
import { EnigmaIllustration } from './features/enigma/EnigmaIllustration'
import { PasswordGamePage } from './games/password-game/PasswordGamePage'
import { SudokuPage } from './games/sudoku/SudokuPage'
import {
  getInitialLanguage,
  saveLanguage,
  type Language,
} from './i18n/language'
import { translations } from './i18n/translations'
import { SystemDesignPage } from './learning/system-design/SystemDesignPage'
import { designCopy } from './learning/system-design/catalog'
import { CloudAtlasPage } from './learning/cloud-atlas/CloudAtlasPage'
import { logger } from './platform/browserLogger'
import { getBrowserStorage } from './platform/browserStorage'
import { Karamel } from './ui/Karamel'
import { FeatureGrid } from './ui/FeatureGrid'
import { DrawingIllustration } from './ui/DrawingIllustration'
import { RecordPlayerPage } from './features/record-player/RecordPlayerPage'
import { RecordPlayerIllustration } from './features/record-player/RecordPlayerIllustration'
import { recordCopy } from './features/record-player/recordCopy'
import { PatiPicassoPage } from './games/pati-picasso/PatiPicassoPage'
import { drawingCopy } from './games/pati-picasso/copy'
import { FootballTacticsPage } from './features/football-tactics/FootballTacticsPage'
import { FootballIllustration } from './features/football-tactics/FootballIllustration'
import { tacticsCopy } from './features/football-tactics/copy'

const WorldRadioPage = lazy(() =>
  import('./features/world-radio/WorldRadioPage').then((module) => ({
    default: module.WorldRadioPage,
  })),
)

function WorldRadioRoute({ language }: Readonly<{ language: Language }>) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-items-center bg-[#050817] text-caramel-light">
          <p className="font-black tracking-[0.18em] uppercase">Tuning in…</p>
        </main>
      }
    >
      <WorldRadioPage language={language} />
    </Suspense>
  )
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 focus-visible:ring-offset-4 focus-visible:ring-offset-cream'

function SiteHeader({
  language,
  onLanguageChange,
}: Readonly<{
  language: Language
  onLanguageChange: (language: Language) => void
}>) {
  const copy = translations[language]

  return (
    <header className="border-b border-ink/10 bg-white/75 backdrop-blur-sm">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-8">
        <Link
          to="/"
          className={`${focusRing} flex items-center gap-2 rounded-xl font-display text-xl font-black tracking-tight text-ink sm:text-2xl`}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-caramel-light shadow-[inset_0_-3px_0_rgba(45,27,41,0.14)]">
            <Karamel className="h-8 w-8" />
          </span>
          karamel.games
        </Link>

        <div className="flex items-center justify-end">
          <label className="sr-only" htmlFor="language-selector">
            {copy.languageLabel}
          </label>
          <span className="relative inline-flex">
            <select
              id="language-selector"
              value={language}
              onChange={(event) =>
                onLanguageChange(event.target.value as Language)
              }
              className={`${focusRing} min-h-11 appearance-none rounded-full border-2 border-ink bg-white py-2 pr-10 pl-3 font-bold text-ink shadow-[3px_3px_0_#2d1b29]`}
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="m4 6 4 4 4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <nav
          aria-label={copy.navigationLabel}
          className="col-span-2 grid grid-cols-2 gap-3 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:flex"
        >
          <Link
            to="/system-design"
            className={`${focusRing} inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink bg-mint px-5 font-bold text-ink shadow-[3px_3px_0_#2d1b29] transition hover:-translate-y-0.5 hover:shadow-[4px_5px_0_#2d1b29] active:translate-y-0 active:shadow-[1px_1px_0_#2d1b29] motion-reduce:transform-none`}
          >
            {copy.learn}
          </Link>
          <Link
            to="/sudoku"
            className={`${focusRing} inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink bg-white px-5 font-bold text-ink shadow-[3px_3px_0_#2d1b29] transition hover:-translate-y-0.5 hover:shadow-[4px_5px_0_#2d1b29] active:translate-y-0 active:shadow-[1px_1px_0_#2d1b29] motion-reduce:transform-none`}
          >
            {copy.play}
          </Link>
        </nav>
      </div>
    </header>
  )
}

function GameCard({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].home

  return (
    <Link
      to="/the-password-game"
      aria-label={copy.playGameLabel}
      onClick={() => logger.info('game_opened', { game: 'the-password-game' })}
      className={`${focusRing} group relative grid overflow-hidden rounded-[2rem] border-2 border-ink bg-violet-soft p-6 shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] active:translate-y-0 active:shadow-[3px_3px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[1fr_13rem] sm:p-8`}
    >
      <div className="relative z-10 flex flex-col items-start">
        <span className="mb-8 inline-flex rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-black tracking-[0.16em] text-ink uppercase">
          {copy.gameNumber}
        </span>
        <h3 className="max-w-md font-display text-3xl leading-[0.96] font-black tracking-tight text-ink sm:text-5xl">
          {copy.gameTitle}
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed font-medium text-ink/75 sm:text-lg">
          {copy.gameDescription}
        </p>
        <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white">
          {copy.playNow}
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
          >
            →
          </span>
        </span>
      </div>

      <div className="home-feature-art home-feature-art--password">
        <div className="absolute right-2 bottom-1 size-40 rounded-full bg-white/70 sm:size-48" />
        <Karamel className="absolute right-0 bottom-0 h-52 w-52 rotate-3 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2 motion-reduce:transform-none sm:h-60 sm:w-60" />
        <span
          aria-hidden="true"
          className="absolute top-0 right-3 rotate-12 rounded-xl border-2 border-ink bg-lemon px-3 py-2 font-display text-sm font-black text-ink shadow-[3px_3px_0_#2d1b29]"
        >
          {copy.secureish}
        </span>
      </div>
    </Link>
  )
}

function SudokuCard({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].home

  return (
    <Link
      to="/sudoku"
      aria-label={copy.playSudokuLabel}
      onClick={() => logger.info('game_opened', { game: 'sudoku' })}
      className={`${focusRing} group relative grid overflow-hidden rounded-[2rem] border-2 border-ink bg-mint p-6 shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[1fr_13rem] sm:p-8`}
    >
      <div className="relative z-10 flex flex-col items-start">
        <span className="mb-8 inline-flex rounded-full border-2 border-ink bg-lemon px-3 py-1 text-xs font-black tracking-[0.16em] uppercase">
          {copy.sudokuNumber}
        </span>
        <h3 className="font-display text-3xl leading-[0.96] font-black tracking-tight text-ink sm:text-5xl">
          {copy.sudokuTitle}
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed font-medium text-ink/75 sm:text-lg">
          {copy.sudokuDescription}
        </p>
        <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white">
          {copy.playSudoku} <span aria-hidden="true">→</span>
        </span>
      </div>
      <div className="home-feature-art home-feature-art--sudoku">
        <div
          aria-hidden="true"
          className="absolute right-2 bottom-1 grid size-44 grid-cols-3 overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_#2d1b29]"
        >
          {[5, '', 3, 6, 7, '', 1, '', 9].map((value, index) => (
            <span
              key={index}
              className="grid place-items-center border border-ink/25 font-display text-xl font-black text-violet"
            >
              {value}
            </span>
          ))}
        </div>
        <span
          aria-hidden="true"
          className="absolute -top-2 right-0 rotate-6 rounded-full border-2 border-ink bg-lemon px-3 py-2 text-xl shadow-[2px_2px_0_#2d1b29]"
        >
          🐟
        </span>
      </div>
    </Link>
  )
}

function WorldRadioCard({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].home

  return (
    <Link
      to="/world-radio"
      aria-label={copy.exploreRadioLabel}
      onClick={() =>
        logger.info('experience_opened', { experience: 'world-radio' })
      }
      className={`${focusRing} group relative grid overflow-hidden rounded-[2rem] border-2 border-ink bg-[#101a43] p-6 text-white shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[1fr_13rem] sm:p-8`}
    >
      <div className="relative z-10 flex flex-col items-start">
        <span className="mb-8 inline-flex rounded-full border border-caramel/70 bg-caramel/15 px-3 py-1 text-xs font-black tracking-[0.16em] text-caramel-light uppercase">
          {copy.radioNumber}
        </span>
        <h3 className="font-display text-3xl leading-[0.96] font-black tracking-tight sm:text-5xl">
          {copy.radioTitle}
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed font-medium text-white/70 sm:text-lg">
          {copy.radioDescription}
        </p>
        <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-caramel px-5 py-3 font-black text-ink">
          {copy.exploreRadio} <span aria-hidden="true">→</span>
        </span>
      </div>
      <div className="home-feature-art home-feature-art--radio">
        <div className="absolute right-0 bottom-0 grid size-44 place-items-center rounded-full border-2 border-[#78e4d5]/60 bg-[radial-gradient(circle_at_35%_30%,#2879a9,#14275e_55%,#071027)] shadow-[0_0_45px_rgba(120,228,213,0.35)] transition duration-500 group-hover:rotate-12 motion-reduce:transform-none">
          <span aria-hidden="true" className="text-7xl">
            🌍
          </span>
        </div>
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 text-2xl text-caramel-light"
        >
          ✦
        </span>
      </div>
    </Link>
  )
}

function HomePage({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].home

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-20">
      <section className="grid items-center gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div>
          <p className="mb-5 inline-flex rotate-[-1deg] rounded-full border-2 border-ink bg-mint px-4 py-2 text-sm font-black tracking-wide text-ink shadow-[3px_3px_0_#2d1b29]">
            {copy.tagline}
          </p>
          <h1 className="max-w-3xl font-display text-5xl leading-[0.92] font-black tracking-[-0.045em] text-balance text-ink sm:text-7xl lg:text-8xl">
            {copy.headlineStart}{' '}
            <span className="block text-violet">{copy.headlineEnd}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed font-medium text-ink/70 sm:text-xl">
            {copy.introduction}
          </p>
        </div>

        <div className="relative mx-auto hidden w-full max-w-xs lg:block">
          <div className="absolute inset-3 rotate-6 rounded-[3rem] border-2 border-ink bg-lemon shadow-[8px_9px_0_#2d1b29]" />
          <Karamel className="relative z-10 h-auto w-full -rotate-3" />
          <span
            aria-hidden="true"
            className="absolute -top-4 -left-8 z-20 text-4xl"
          >
            ✦
          </span>
        </div>
      </section>

      <section className="mt-20 sm:mt-28" aria-labelledby="games-heading">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-black tracking-[0.18em] text-violet uppercase">
              {copy.freshFromToyBox}
            </p>
            <h2
              id="games-heading"
              className="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl"
            >
              {copy.pickYourNonsense}
            </h2>
          </div>
          <span className="hidden font-bold text-ink/55 sm:block">
            {copy.gameCount}
          </span>
        </div>
        <FeatureGrid>
          <Link
            to="/hangman?mode=online"
            aria-label={hangmanCopy[language].play}
            className={`${focusRing} rounded-[2rem] border-2 border-ink bg-mint shadow-[6px_7px_0_#2d1b29]`}
          >
            <div>
              <span className="text-sm font-black">
                {hangmanCopy[language].eyebrow}
              </span>
              <h3 className="font-display font-black">
                {hangmanCopy[language].title}
              </h3>
              <p>{hangmanCopy[language].intro}</p>
              <span className="mt-5 inline-flex rounded-full bg-ink px-5 py-3 font-black text-white">
                {hangmanCopy[language].play} →
              </span>
            </div>
            <div className="home-feature-art">
              <HangmanDrawing count={3} />
            </div>
          </Link>
          <Link
            to="/enigma"
            className={`${focusRing} group grid items-center gap-6 overflow-hidden rounded-[2rem] border-2 border-ink bg-lemon p-6 shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[minmax(0,1fr)_16rem] sm:p-8`}
          >
            <div>
              <h3 className="text-3xl font-black">
                {language === 'tr' ? 'Enigma odası' : 'The Enigma room'}
              </h3>
              <p className="mt-3">
                {language === 'tr'
                  ? 'Makinenizi ayarlayın, mesajları şifreleyin ve aynı ayarlarla çözün.'
                  : 'Set your machine, encrypt messages, and decode with matching settings.'}
              </p>
              <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white">
                <span>{language === 'tr' ? 'Odaya gir' : 'Enter room'}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                >
                  →
                </span>
              </span>
            </div>
            <div className="home-feature-art">
              <EnigmaIllustration />
            </div>
          </Link>
          <Link
            to="/record-player"
            className={`${focusRing} group grid items-center gap-6 overflow-hidden rounded-[2rem] border-2 border-ink bg-[#242b26] p-6 text-cream shadow-[6px_7px_0_#2d1b29] sm:grid-cols-[minmax(0,1fr)_18rem] sm:p-8`}
          >
            <div>
              <h3 className="text-3xl font-black">
                {language === 'tr' ? 'Plak odası' : 'The record room'}
              </h3>
              <p className="mt-3">
                {language === 'tr'
                  ? 'Bir plak seç, iğneyi indir ve müziğin tadını çıkar.'
                  : 'Pick a record, drop the needle, and stay a while.'}
              </p>
              <span className="mt-6 inline-block rounded-full bg-caramel px-5 py-3 font-black text-ink">
                {language === 'tr'
                  ? 'Koleksiyonu keşfet →'
                  : 'Explore the collection →'}
              </span>
            </div>
            <div className="home-feature-art">
              <RecordPlayerIllustration />
            </div>
          </Link>
          <WorldRadioCard language={language} />
          <Link
            to="/pati-picasso"
            className={`${focusRing} group grid items-center gap-6 rounded-[2rem] border-2 border-ink bg-[#e8e9fc] p-8 shadow-[6px_7px_0_#2d1b29] sm:grid-cols-[1fr_auto]`}
          >
            <div>
              <p className="text-sm font-black tracking-widest">
                {language === 'tr'
                  ? 'ÇİZ · TAHMİN ET · MIRILDA'
                  : 'DRAW · GUESS · PURR'}
              </p>
              <h3 className="mt-2 text-3xl font-black">Pati Picasso</h3>
              <p className="mt-3">
                {language === 'tr'
                  ? 'Arkadaşlarını atölyeye çağır. Bir kedi çizsin, diğerleri bilsin!'
                  : 'Invite your friends to the studio. One cat sketches, the others guess!'}
              </p>
              <span className="mt-6 inline-block rounded-full bg-caramel px-5 py-3 font-black">
                {language === 'tr' ? 'Atölyeyi aç →' : 'Open the studio →'}
              </span>
            </div>
            <div className="home-feature-art">
              <DrawingIllustration />
            </div>
          </Link>
          <SudokuCard language={language} />
          <GameCard language={language} />
          <Link
            to="/football-tactics"
            aria-label={
              language === 'tr'
                ? 'Futbol taktik tahtasını aç'
                : 'Open football tactics board'
            }
            className={`${focusRing} group grid overflow-hidden rounded-[2rem] border-2 border-ink bg-[#d4ebd8] p-6 shadow-[6px_7px_0_#2d1b29]`}
          >
            <div>
              <p className="text-sm font-black tracking-widest">
                {tacticsCopy[language].prototype}
              </p>
              <h3 className="mt-2 font-display font-black">
                {tacticsCopy[language].title}
              </h3>
              <p className="mt-3">{tacticsCopy[language].cardIntro}</p>
              <span className="mt-6 inline-block rounded-full bg-ink px-5 py-3 font-black text-white">
                {tacticsCopy[language].open} →
              </span>
            </div>
            <div className="home-feature-art">
              <FootballIllustration />
            </div>
          </Link>
        </FeatureGrid>
      </section>

      <section className="mt-20 sm:mt-28" aria-labelledby="learning-heading">
        <p className="text-sm font-black tracking-[0.18em] text-violet uppercase">
          {copy.learningKicker}
        </p>
        <h2
          id="learning-heading"
          className="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl"
        >
          {copy.learningHeading}
        </h2>
        <Link
          to="/system-design"
          aria-label={designCopy[language].action}
          className={`${focusRing} group mt-7 grid overflow-hidden rounded-[2rem] border-2 border-ink bg-mint p-6 shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[1fr_auto] sm:items-center sm:p-8`}
        >
          <span>
            <span className="font-display text-3xl font-black text-ink sm:text-5xl">
              {designCopy[language].title}
            </span>
            <span className="mt-3 block max-w-2xl text-base font-medium text-ink/70 sm:text-lg">
              {designCopy[language].description}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="mt-6 text-4xl transition-transform group-hover:translate-x-1 motion-reduce:transform-none sm:mt-0"
          >
            ⇄ →
          </span>
        </Link>
      </section>
    </main>
  )
}

function SiteFooter({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].footer

  return (
    <footer className="border-t border-ink/10 bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-sm font-semibold text-ink/65 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>{copy.supervised}</p>
        <p>{copy.purpose}</p>
      </div>
    </footer>
  )
}

function App() {
  const location = useLocation()
  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = previous
    }
  }, [])
  useEffect(() => {
    if (!location.hash)
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname, location.search, location.key, location.hash])
  const [language, setLanguage] = useState(() =>
    getInitialLanguage(getBrowserStorage(), [
      ...navigator.languages,
      navigator.language,
    ]),
  )

  useEffect(() => {
    const copy = translations[language]
    const metadata =
      location.pathname === '/system-design'
        ? {
            title: `${designCopy[language].title} · karamel.games`,
            description: designCopy[language].description,
          }
        : location.pathname === '/hangman'
          ? {
              title: `${hangmanCopy[language].title} | karamel.games`,
              description: hangmanCopy[language].intro,
            }
          : location.pathname === '/football-tactics'
            ? {
                title: `${tacticsCopy[language].title} | karamel.games`,
                description: tacticsCopy[language].intro,
              }
            : location.pathname === '/pati-picasso'
              ? {
                  title: 'Pati Picasso | karamel.games',
                  description: drawingCopy[language].intro,
                }
              : location.pathname === '/record-player'
                ? {
                    title: `${recordCopy[language].title} | karamel.games`,
                    description: recordCopy[language].intro,
                  }
                : location.pathname === '/cloud-cheatsheet'
                  ? copy.cloudAtlas.metadata
                  : location.pathname === '/world-radio'
                    ? copy.worldRadio.metadata
                    : copy.metadata

    document.documentElement.lang = language
    document.title = metadata.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', metadata.description)
  }, [language, location.pathname])

  function changeLanguage(nextLanguage: Language) {
    saveLanguage(getBrowserStorage(), nextLanguage)
    setLanguage(nextLanguage)
  }

  if (location.pathname === '/world-radio') {
    return <WorldRadioRoute language={language} />
  }

  return (
    <div
      className={`flex min-h-svh flex-col bg-cream text-ink ${location.pathname === '/enigma' ? 'enigma-app-shell' : ''}`}
    >
      <SiteHeader language={language} onLanguageChange={changeLanguage} />
      <Routes>
        <Route path="/hangman" element={<HangmanPage language={language} />} />
        <Route
          path="/football-tactics"
          element={<FootballTacticsPage language={language} />}
        />
        <Route
          path="/pati-picasso"
          element={<PatiPicassoPage language={language} />}
        />
        <Route
          path="/system-design"
          element={<SystemDesignPage language={language} />}
        />
        <Route path="/" element={<HomePage language={language} />} />
        <Route
          path="/the-password-game"
          element={<PasswordGamePage language={language} />}
        />
        <Route
          path="/record-player"
          element={<RecordPlayerPage language={language} />}
        />
        <Route path="/enigma" element={<EnigmaPage language={language} />} />
        <Route path="/sudoku" element={<SudokuPage />} />
        <Route
          path="/world-radio"
          element={<WorldRadioRoute language={language} />}
        />
        <Route
          path="/cloud-cheatsheet"
          element={<CloudAtlasPage language={language} />}
        />
      </Routes>
      {location.pathname !== '/enigma' && <SiteFooter language={language} />}
    </div>
  )
}

export default App
