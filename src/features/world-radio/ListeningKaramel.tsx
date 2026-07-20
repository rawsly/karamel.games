import { Karamel } from '../../ui/Karamel'

export function ListeningKaramel({
  className = '',
}: Readonly<{ className?: string }>) {
  return (
    <div
      data-testid="listening-karamel"
      className={`world-radio-listening-karamel relative ${className}`}
    >
      <Karamel className="h-auto w-full drop-shadow-[0_16px_28px_rgba(0,0,0,0.45)]" />
      <svg
        data-testid="karamel-headphones"
        aria-hidden="true"
        viewBox="0 0 240 220"
        className="pointer-events-none absolute inset-0 h-auto w-full"
      >
        <path
          d="M76 111V98c0-37 23-60 57-60s56 23 56 60v13"
          fill="none"
          stroke="#2d1b29"
          strokeLinecap="round"
          strokeWidth="16"
        />
        <path
          d="M76 111V98c0-37 23-60 57-60s56 23 56 60v13"
          fill="none"
          stroke="#ded5ff"
          strokeLinecap="round"
          strokeWidth="9"
        />
        <rect
          x="61"
          y="94"
          width="26"
          height="49"
          rx="11"
          fill="#7450e8"
          stroke="#2d1b29"
          strokeWidth="5"
        />
        <rect
          x="179"
          y="94"
          width="26"
          height="49"
          rx="11"
          fill="#7450e8"
          stroke="#2d1b29"
          strokeWidth="5"
        />
        <circle cx="74" cy="119" r="5" fill="#ffd48a" />
        <circle cx="192" cy="119" r="5" fill="#ffd48a" />
      </svg>
    </div>
  )
}
