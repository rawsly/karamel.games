export function FootballIllustration() {
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="#fff9ed"
      strokeWidth="3"
    >
      <rect
        x="12"
        y="10"
        width="206"
        height="174"
        rx="14"
        fill="#17684e"
        stroke="#2d1b29"
        strokeWidth="4"
      />
      <path d="M28 25h174v144H28ZM28 97h174M74 25v30h81V25M74 169v-30h81v30" />
      <circle cx="115" cy="97" r="22" />
      {[
        [115, 153],
        [56, 123],
        [166, 123],
        [79, 85],
        [153, 77],
      ].map(([x, y], index) => (
        <g key={index}>
          <circle
            cx={x}
            cy={y}
            r="10"
            fill="#ffe76a"
            stroke="#2d1b29"
            strokeWidth="2"
          />
          <text
            x={x}
            y={y + 4}
            fill="#2d1b29"
            stroke="none"
            textAnchor="middle"
            fontSize="12"
            fontWeight="900"
          >
            {index + 1}
          </text>
        </g>
      ))}
      <path
        d="m80 69 11-12m-13 1 13-1-1 13"
        stroke="#a8ebcf"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="180"
        cy="42"
        r="9"
        fill="#f17886"
        stroke="#2d1b29"
        strokeWidth="2"
      />
    </svg>
  )
}
