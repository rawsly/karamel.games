export function SpaceBackdrop() {
  return (
    <div
      data-testid="radio-space-backdrop"
      aria-hidden="true"
      className="radio-space-backdrop"
    >
      <div className="radio-space-stars" />
      <div data-celestial-body="sun" className="radio-space-sun" />
      <svg
        data-celestial-body="moon"
        className="radio-space-moon"
        viewBox="0 0 120 120"
      >
        <defs>
          <radialGradient id="radio-moon-light" cx="28%" cy="28%" r="76%">
            <stop stopColor="#e4e6d9" />
            <stop offset="0.55" stopColor="#9ca8b6" />
            <stop offset="1" stopColor="#1a2845" />
          </radialGradient>
          <clipPath id="radio-moon-disc">
            <circle cx="60" cy="60" r="48" />
          </clipPath>
        </defs>
        <circle cx="60" cy="60" r="48" fill="url(#radio-moon-light)" />
        <g clipPath="url(#radio-moon-disc)" fill="#45556b" opacity="0.3">
          <circle cx="38" cy="39" r="11" />
          <circle cx="72" cy="32" r="6" />
          <circle cx="49" cy="77" r="14" />
          <circle cx="84" cy="68" r="9" />
          <circle cx="28" cy="65" r="4" />
        </g>
        <g fill="none" stroke="#e8ebdf" opacity="0.22">
          <path d="M28 40a11 11 0 0 1 19-8M36 79a14 14 0 0 1 23-12M76 69a9 9 0 0 1 15-7" />
        </g>
      </svg>
      <svg
        data-celestial-body="planet"
        className="radio-space-planet"
        viewBox="0 0 200 130"
      >
        <defs>
          <linearGradient id="radio-planet-light" x2="0.8" y2="1">
            <stop stopColor="#edc5a0" />
            <stop offset="0.45" stopColor="#a27c91" />
            <stop offset="1" stopColor="#252642" />
          </linearGradient>
        </defs>
        <g transform="rotate(-24 100 65)">
          <ellipse
            cx="100"
            cy="65"
            rx="90"
            ry="24"
            fill="none"
            stroke="#b598a3"
            strokeWidth="9"
            opacity="0.4"
          />
          <circle cx="100" cy="65" r="38" fill="url(#radio-planet-light)" />
          <path
            d="M10 65a90 24 0 0 0 180 0"
            fill="none"
            stroke="#d8b5a5"
            strokeWidth="9"
            opacity="0.65"
          />
          <path
            d="M15 65a85 20 0 0 0 170 0"
            fill="none"
            stroke="#f3d2b0"
            strokeWidth="1"
            opacity="0.5"
          />
        </g>
      </svg>
    </div>
  )
}
