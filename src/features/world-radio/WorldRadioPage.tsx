import { Link } from 'react-router-dom'

import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import { WorldGlobe } from './WorldGlobe'

export function WorldRadioPage({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].worldRadio

  return (
    <main className="relative isolate min-h-svh overflow-hidden bg-[#050817] text-white">
      <WorldGlobe label={copy.globeLabel} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,transparent_0%,transparent_25%,rgba(5,8,23,0.3)_55%,rgba(5,8,23,0.92)_100%)]"
      />

      <div className="pointer-events-none relative z-10 flex min-h-svh flex-col p-5 sm:p-8 lg:p-10">
        <div className="pointer-events-auto flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-[#0b1230]/75 px-4 font-black text-white shadow-lg backdrop-blur-md transition hover:border-caramel/70 hover:bg-[#111b43] focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none"
          >
            <span aria-hidden="true">←</span> {copy.backToArcade}
          </Link>
          <span className="rounded-full border border-caramel/40 bg-[#0b1230]/75 px-4 py-2 text-xs font-black tracking-[0.18em] text-caramel-light uppercase backdrop-blur-md sm:text-sm">
            {copy.badge}
          </span>
        </div>

        <section className="mt-auto max-w-xl pb-3 sm:pb-7 lg:pb-10">
          <p className="text-sm font-black tracking-[0.22em] text-[#78e4d5] uppercase">
            {copy.kicker}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[0.92] font-black tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed font-semibold text-white/72 sm:text-lg">
            {copy.introduction}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <p className="rounded-full border border-white/20 bg-[#0b1230]/75 px-4 py-2 text-sm font-bold text-white/85 backdrop-blur-md">
              <span aria-hidden="true">↻</span> {copy.instructions}
            </p>
            <p className="rounded-full border border-caramel/30 bg-caramel/10 px-4 py-2 text-sm font-bold text-caramel-light backdrop-blur-md">
              <span aria-hidden="true">●</span> {copy.status}
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
