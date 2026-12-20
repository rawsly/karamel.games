import { Link } from 'react-router-dom'
import type { Language } from '../i18n/language'
import { translations } from '../i18n/translations'
import { WinterIllustration } from '../games/tombala/WinterIllustration'
import './newYear.css'

export function NewYearSpotlight({ language }: { language: Language }) {
  const tr = language === 'tr'
  const copy = translations[language].home
  return (
    <>
      <div className="winter-intro">
        <h1>
          {copy.headlineStart} {copy.headlineEnd}
        </h1>
        <span>{copy.tagline}</span>
      </div>
      <Link
        to="/tombala"
        className="winter-spotlight"
        aria-label={tr ? 'Tombala oyna' : 'Play Bingo'}
      >
        <div className="winter-copy">
          <span className="winter-badge">
            <span aria-hidden="true">✦</span>{' '}
            {tr ? 'Yılbaşı Özel' : 'New Year’s special'}
          </span>
          <h2>Tombala</h2>
          <p>
            {tr
              ? 'Arkadaşlarını masaya çağır ya da botlarla oyna. Kartını ilk tamamlayan kasayı kazansın!'
              : 'Invite friends to the table or play with bots. Be the first to fill your card and win the pot!'}
          </p>
          <div className="winter-actions">
            <span className="winter-play">
              {tr ? 'Tombala oyna' : 'Play Bingo'}{' '}
              <span aria-hidden="true">→</span>
            </span>
            <span>
              {tr ? '2–8 oyuncu · 10 tur' : '2–8 players · 10 rounds'}
            </span>
          </div>
        </div>
        <div className="winter-scene">
          <WinterIllustration />
        </div>
      </Link>
    </>
  )
}
