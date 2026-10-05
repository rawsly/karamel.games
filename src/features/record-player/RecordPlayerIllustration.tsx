/** Decorative turntable for the homepage; the card text supplies its meaning. */
export function RecordPlayerIllustration() {
  return (
    <svg
      viewBox="0 0 340 280"
      aria-hidden="true"
      focusable="false"
      data-testid="record-player-card-illustration"
      className="pointer-events-none mx-auto w-full max-w-80 -rotate-3 transition-transform duration-300 group-hover:rotate-0 motion-reduce:transform-none"
      fill="none"
      stroke="#201d1a"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <ellipse
        cx="173"
        cy="257"
        rx="150"
        ry="13"
        fill="#111b15"
        stroke="none"
      />
      {/* Open tinted dust cover and its hinges. */}
      <path
        d="M35 104 48 28 296 28 310 104Z"
        fill="#b8d2bf"
        fillOpacity=".12"
        stroke="#8ca494"
      />
      <path
        d="m63 40-8 49m16-49-8 49M86 40h186"
        stroke="#dbe5d8"
        strokeOpacity=".3"
        strokeWidth="2"
      />
      <path d="M62 96v17m217-17v17" stroke="#b8b8a6" strokeWidth="7" />
      {/* Solid walnut cabinet, bevel, and feet. */}
      <path d="M24 120 40 100h262l16 20v112l-14 15H39l-15-15Z" fill="#704630" />
      <path d="M24 120h294v102H24Z" fill="#ba8151" />
      <path d="M39 232h265" stroke="#d6a270" strokeWidth="2" />
      <path d="M43 137v64m8-58v52m246-54v58" stroke="#8a5939" strokeWidth="2" />
      <path d="M52 247v8h30v-8m179 0v8h30v-8" fill="#151c18" />
      <rect x="38" y="112" width="266" height="106" rx="9" fill="#e0d8bb" />
      {/* Vinyl grooves and the warm paper label. */}
      <ellipse cx="143" cy="163" rx="87" ry="48" fill="#969789" />
      <ellipse cx="143" cy="159" rx="81" ry="44" fill="#1b2221" />
      {[72, 63, 54, 45].map((radius) => (
        <ellipse
          key={radius}
          cx="143"
          cy="159"
          rx={radius}
          ry={radius * 0.54}
          stroke="#414947"
          strokeWidth="1"
        />
      ))}
      <path
        d="m86 134 27 13m-36-7 27 11m67 21 31 15"
        stroke="#717b75"
        strokeOpacity=".65"
        strokeWidth="2"
      />
      <ellipse cx="143" cy="159" rx="27" ry="15" fill="#edb65f" stroke="none" />
      <path d="M132 155h22m-19 8h16" stroke="#8e562c" strokeWidth="2" />
      <ellipse cx="143" cy="159" rx="4" ry="3" fill="#e8e9df" />
      {/* Counterweight, pivot, bent silver tonearm, and cartridge. */}
      <rect x="263" y="120" width="19" height="23" rx="4" fill="#454b43" />
      <ellipse cx="270" cy="145" rx="13" ry="9" fill="#9da596" />
      <path d="m270 141-10 41-46 13" stroke="#29332e" strokeWidth="10" />
      <path d="m270 138-10 41-46 13" stroke="#e2e5d9" strokeWidth="6" />
      <path d="m208 185 14 11-17 9-13-11Z" fill="#303f36" />
      <path d="m199 199-3 7" stroke="#d9ddca" strokeWidth="2" />
      {/* Speed dial, illuminated power button, and front badge. */}
      <ellipse cx="64" cy="200" rx="10" ry="6" fill="#546453" />
      <path d="m64 199 4-2" stroke="#f7efd8" strokeWidth="2" />
      <rect x="269" y="191" width="20" height="11" rx="3" fill="#465549" />
      <circle cx="279" cy="196" r="2" fill="#eabc65" stroke="none" />
      <rect
        x="128"
        y="228"
        width="86"
        height="10"
        rx="3"
        fill="#473b2d"
        stroke="none"
      />
      <path d="M143 233h56" stroke="#d6b17e" strokeWidth="2" />
    </svg>
  )
}
