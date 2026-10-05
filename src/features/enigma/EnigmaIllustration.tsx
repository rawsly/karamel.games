/** Decorative, scalable companion to the homepage card's text. */
export function EnigmaIllustration() {
  return (
    <svg
      viewBox="0 0 320 300"
      aria-hidden="true"
      focusable="false"
      data-testid="enigma-card-illustration"
      className="pointer-events-none mx-auto w-full max-w-80 -rotate-3 transition-transform duration-200 group-hover:rotate-0 motion-reduce:transform-none"
      fill="none"
      stroke="#2d1b29"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <ellipse
        cx="163"
        cy="276"
        rx="135"
        ry="13"
        fill="#2d1b29"
        opacity=".12"
        stroke="none"
      />
      <path
        d="M34 103 48 25Q49 17 59 17H261Q271 17 272 25L286 103Z"
        fill="#b67742"
      />
      <path d="m49 89 11-57h200l11 57Z" fill="#e3ae70" />
      <path d="M61 43h197M57 76h205" stroke="#b67742" strokeWidth="2" />
      <text
        x="160"
        y="66"
        textAnchor="middle"
        fill="#2d1b29"
        stroke="none"
        fontFamily="Georgia, serif"
        fontSize="22"
        letterSpacing="5"
      >
        ENIGMA
      </text>
      <path d="M32 104h256l12 151q0 17-17 17H37q-17 0-17-17Z" fill="#b67742" />
      <path d="M44 113h232l10 140H34Z" fill="#333d40" />
      <path d="M52 114v-10m216 10v-10" stroke="#f4d39b" strokeWidth="8" />
      {[100, 160, 220].map((x, i) => (
        <g key={x}>
          <rect
            x={x - 20}
            y="123"
            width="40"
            height="37"
            rx="5"
            fill="#87958c"
          />
          <rect
            x={x - 14}
            y="128"
            width="28"
            height="25"
            rx="2"
            fill="#fff4cb"
          />
          <text
            x={x}
            y="147"
            textAnchor="middle"
            fill="#2d1b29"
            stroke="none"
            fontSize="18"
            fontWeight="900"
          >
            {['A', 'B', 'C'][i]}
          </text>
        </g>
      ))}
      {['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'].map((row, r) => (
        <g key={row}>
          {[...row].map((letter, c) => {
            const x = 57 + c * 25 + (r === 1 ? 12 : 0)
            return (
              <g key={letter}>
                {letter === 'E' && (
                  <circle
                    cx={x}
                    cy={173 + r * 18}
                    r="14"
                    fill="#ffe76a"
                    opacity=".2"
                    stroke="none"
                  />
                )}
                <circle
                  cx={x}
                  cy={173 + r * 18}
                  r="7"
                  fill={letter === 'E' ? '#ffe76a' : '#65736c'}
                  stroke="#a6b6a7"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={224 + r * 19}
                  r="9"
                  fill="#182528"
                  stroke="#a6b6a7"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={227 + r * 19}
                  textAnchor="middle"
                  fill="#fff4cb"
                  stroke="none"
                  fontSize="8"
                  fontWeight="700"
                >
                  {letter}
                </text>
              </g>
            )
          })}
        </g>
      ))}
      <path d="M24 265h272l-4 18H28Z" fill="#593e32" />
      {[58, 92, 126, 160, 194, 228, 262].map((x) => (
        <circle key={x} cx={x} cy="274" r="3" fill="#e3ae70" strokeWidth="1" />
      ))}
      <path
        d="M58 274q0 23 34 0m34 0q23 24 68 0m34 0q17 18 34 0"
        stroke="#a9dfc4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="m288 36 5-9m5 21 10-2M24 66l-9-4"
        stroke="#a97526"
        strokeLinecap="round"
      />
    </svg>
  )
}
