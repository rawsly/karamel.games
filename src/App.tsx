import { Link, Route, Routes } from 'react-router-dom'

import { logger } from './platform/browserLogger'
import { Karamel } from './ui/Karamel'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 focus-visible:ring-offset-4 focus-visible:ring-offset-cream'

function SiteHeader() {
  return (
    <header className="border-b border-ink/10 bg-white/75 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link
          to="/"
          className={`${focusRing} flex items-center gap-2 rounded-xl font-display text-xl font-black tracking-tight text-ink sm:text-2xl`}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-caramel-light shadow-[inset_0_-3px_0_rgba(45,27,41,0.14)]">
            <Karamel className="h-8 w-8" />
          </span>
          rawsly.fun
        </Link>

        <nav aria-label="Primary navigation">
          <Link
            to="/the-password-game"
            className={`${focusRing} inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-white px-5 font-bold text-ink shadow-[3px_3px_0_#2d1b29] transition hover:-translate-y-0.5 hover:shadow-[4px_5px_0_#2d1b29] active:translate-y-0 active:shadow-[1px_1px_0_#2d1b29] motion-reduce:transform-none`}
          >
            Play
          </Link>
        </nav>
      </div>
    </header>
  )
}

function GameCard() {
  return (
    <Link
      to="/the-password-game"
      aria-label="Play The Password Game"
      onClick={() => logger.info('game_opened', { game: 'the-password-game' })}
      className={`${focusRing} group relative grid overflow-hidden rounded-[2rem] border-2 border-ink bg-violet-soft p-6 shadow-[6px_7px_0_#2d1b29] transition duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_#2d1b29] active:translate-y-0 active:shadow-[3px_3px_0_#2d1b29] motion-reduce:transform-none sm:grid-cols-[1fr_13rem] sm:p-8`}
    >
      <div className="relative z-10 flex flex-col items-start">
        <span className="mb-8 inline-flex rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-black tracking-[0.16em] text-ink uppercase">
          Game 001
        </span>
        <h3 className="max-w-md font-display text-3xl leading-[0.96] font-black tracking-tight text-ink sm:text-5xl">
          The Password Game
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed font-medium text-ink/75 sm:text-lg">
          Make a password. Follow the rules. Question every life choice that
          brought you here.
        </p>
        <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white">
          Play now
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
          >
            →
          </span>
        </span>
      </div>

      <div className="relative mt-8 min-h-48 sm:mt-0">
        <div className="absolute right-2 bottom-1 size-40 rounded-full bg-white/70 sm:size-48" />
        <Karamel className="absolute right-0 bottom-0 h-52 w-52 rotate-3 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2 motion-reduce:transform-none sm:h-60 sm:w-60" />
        <span
          aria-hidden="true"
          className="absolute top-0 right-3 rotate-12 rounded-xl border-2 border-ink bg-lemon px-3 py-2 font-display text-sm font-black text-ink shadow-[3px_3px_0_#2d1b29]"
        >
          seems secure-ish
        </span>
      </div>
    </Link>
  )
}

function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-20">
      <section className="grid items-center gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div>
          <p className="mb-5 inline-flex rotate-[-1deg] rounded-full border-2 border-ink bg-mint px-4 py-2 text-sm font-black tracking-wide text-ink shadow-[3px_3px_0_#2d1b29]">
            Karamel&apos;s tiny internet arcade
          </p>
          <h1 className="max-w-3xl font-display text-5xl leading-[0.92] font-black tracking-[-0.045em] text-balance text-ink sm:text-7xl lg:text-8xl">
            Small games,{' '}
            <span className="block text-violet">big nonsense.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed font-medium text-ink/70 sm:text-xl">
            A cozy corner of the internet for delightfully unserious games,
            supervised by one extremely qualified cat.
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
              Fresh from the toy box
            </p>
            <h2
              id="games-heading"
              className="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl"
            >
              Pick your nonsense
            </h2>
          </div>
          <span className="hidden font-bold text-ink/55 sm:block">
            1 game · more mischief soon
          </span>
        </div>
        <GameCard />
      </section>
    </main>
  )
}

function PasswordGameTeaser() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-14 sm:px-8 sm:py-20">
      <section className="relative w-full overflow-hidden rounded-[2.5rem] border-2 border-ink bg-white p-7 shadow-[7px_8px_0_#2d1b29] sm:p-12 lg:p-16">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex rounded-full border-2 border-ink bg-lemon px-4 py-2 text-xs font-black tracking-[0.18em] uppercase">
            Coming soon-ish
          </span>
          <h1 className="mt-7 font-display text-5xl leading-[0.95] font-black tracking-[-0.04em] text-ink sm:text-7xl">
            The Password Game
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed font-medium text-ink/70 sm:text-xl">
            Karamel is preparing the rules. Expect unreasonable demands,
            suspiciously specific punctuation, and at least one dramatic sigh.
          </p>
          <Link
            to="/"
            className={`${focusRing} mt-9 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink bg-mint px-6 font-black text-ink shadow-[4px_4px_0_#2d1b29] transition hover:-translate-y-0.5 hover:shadow-[5px_6px_0_#2d1b29] active:translate-y-0 active:shadow-[2px_2px_0_#2d1b29] motion-reduce:transform-none`}
          >
            <span aria-hidden="true">←</span>
            Back to the arcade
          </Link>
        </div>

        <div className="pointer-events-none absolute right-[-4rem] bottom-[-5rem] hidden size-[25rem] rounded-full bg-violet-soft lg:block" />
        <Karamel className="pointer-events-none absolute right-6 bottom-[-2rem] hidden h-72 w-72 rotate-6 lg:block" />
      </section>
    </main>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-sm font-semibold text-ink/65 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Made under the supervision of Karamel.</p>
        <p>Built for giggles, not productivity.</p>
      </div>
    </footer>
  )
}

function App() {
  return (
    <div className="flex min-h-svh flex-col bg-cream text-ink">
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/the-password-game" element={<PasswordGameTeaser />} />
      </Routes>
      <SiteFooter />
    </div>
  )
}

export default App
