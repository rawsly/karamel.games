export function HangmanDrawing({ count }: Readonly<{ count: number }>) {
  return (
    <svg
      viewBox="0 0 240 250"
      aria-hidden="true"
      focusable="false"
      className="hangman-drawing"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
    >
      <path d="M25 230H155M55 230V25H160V55M55 65L95 25" />
      {count > 0 && <circle cx="160" cy="80" r="25" />}
      {count > 1 && <path d="M160 105V165" />}
      {count > 2 && <path d="M160 120L125 145" />}
      {count > 3 && <path d="M160 120L195 145" />}
      {count > 4 && <path d="M160 165L130 205" />}
      {count > 5 && <path d="M160 165L190 205" />}
    </svg>
  )
}
