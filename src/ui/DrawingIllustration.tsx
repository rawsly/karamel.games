/** A tiny drawing studio; the surrounding card supplies its accessible name. */
export function DrawingIllustration() {
  return (
    <svg
      viewBox="0 0 260 240"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-testid="pati-picasso-card-illustration"
      stroke="#2d1b29"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="128"
        cy="225"
        rx="118"
        ry="10"
        fill="#2d1b29"
        opacity=".12"
        stroke="none"
      />
      <g data-drawing-tool="easel">
        <path
          d="M84 17 53 223m92-206 38 206M114 16v196"
          stroke="#9a603a"
          strokeWidth="10"
        />
        <rect x="34" y="30" width="159" height="160" rx="9" fill="#fff9ed" />
        <path d="M31 193h165" stroke="#9a603a" strokeWidth="12" />
        <path d="m72 101-5-38 29 20q18-8 36 0l28-21-4 40" stroke="#7450e8" />
        <path d="M72 101c-9 42 90 46 84 0" stroke="#7450e8" />
        <path
          d="M91 102h1m42 0h1m-26 11 5 4 5-4m-5 4v8m0 0q-9 8-16 0m16 0q9 8 16 0M65 112l-13-4m14 14-14 3m108-13 13-4m-14 14 14 3"
          stroke="#7450e8"
        />
        <path d="M63 158q22-10 42 0t41 0" stroke="#f5a623" strokeWidth="7" />
        <circle cx="172" cy="49" r="5" fill="#a8ebcf" stroke="none" />
      </g>
      <g data-drawing-tool="palette">
        <path
          d="M183 152c-26-8-49 4-48 29 1 26 34 40 59 26 18-10 14-20 2-24-8-3-4-10 3-12 11-4 0-15-16-19Z"
          fill="#ffd48a"
        />
        <circle cx="153" cy="177" r="7" fill="#7450e8" stroke="none" />
        <circle cx="169" cy="164" r="7" fill="#f17886" stroke="none" />
        <circle cx="188" cy="168" r="6" fill="#a8ebcf" stroke="none" />
        <circle cx="161" cy="195" r="7" fill="#54b8e8" stroke="none" />
        <ellipse
          cx="182"
          cy="194"
          rx="5"
          ry="7"
          fill="#e8e9fc"
          strokeWidth="2"
        />
      </g>
      <g data-drawing-tool="brush" transform="rotate(22 221 132)">
        <path d="M215 104h12l-2 98q-4 10-8 0Z" fill="#f5a623" />
        <path d="M214 90h14v22h-14Z" fill="#d4d4e5" />
        <path d="M214 90q-6-20 7-39 3 16 8 25 4 10-1 14Z" fill="#7450e8" />
      </g>
      <path
        d="m15 52 4-9 4 9 9 4-9 4-4 9-4-9-9-4Z"
        fill="#f5a623"
        stroke="none"
      />
    </svg>
  )
}
