function Snowflake({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="none"
      stroke="#fffaf0"
      strokeWidth="2.6"
    >
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0 0V-16M-4-12L0-8L4-12"
        />
      ))}
    </g>
  )
}

function Ticket({
  color,
  transform,
  rows,
}: {
  color: string
  transform: string
  rows: number[][]
}) {
  return (
    <g transform={transform}>
      <rect width="114" height="54" rx="5" fill={color} />
      <g stroke="none" fontSize="8.5" fontWeight="900" textAnchor="middle">
        {rows.flat().map((n, i) => (
          <g
            key={i}
            transform={`translate(${4 + (i % 9) * 12} ${5 + Math.floor(i / 9) * 15})`}
          >
            <rect
              width="10"
              height="13"
              rx="1.5"
              fill={n ? '#fffae5' : '#ffffff33'}
            />
            {n !== 0 && (
              <text x="5" y="10" fill="#302032">
                {n}
              </text>
            )}
          </g>
        ))}
      </g>
    </g>
  )
}

export function WinterIllustration() {
  return (
    <svg
      viewBox="0 0 244 200"
      aria-hidden="true"
      focusable="false"
      stroke="#2d1b29"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#a0d8ea"
        stroke="none"
        d="M16 151C-1 47 73 6 137 10Q235 12 228 144Z"
      />
      <Snowflake x={35} y={61} size={0.67} />
      <Snowflake x={115} y={33} size={0.83} />
      <Snowflake x={208} y={30} size={0.72} />
      <g fill="white" stroke="none">
        {[
          [56, 45],
          [95, 24],
          [139, 48],
          [182, 31],
          [209, 76],
          [21, 92],
          [123, 79],
          [224, 111],
          [153, 19],
          [189, 62],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.4" />
        ))}
      </g>
      <g transform="translate(7 -18)">
        <path fill="#217362" d="M196 66L173 102H181L158 136H231L210 102H218Z" />
        <path fill="#fffdf4" d="M196 65L178 93L191 88L198 94L205 88L214 93Z" />
      </g>
      <path
        fill="#fffcf2"
        d="M5 164Q11 142 27 147Q40 130 57 138Q129 111 201 146Q234 139 239 168Q224 192 112 188Q12 186 5 164Z"
      />
      <ellipse cx="121" cy="169" rx="97" ry="11" stroke="none" fill="#bfdfef" />
      <path
        fill="#db3947"
        d="M51 86L34 62Q41 51 61 59Q76 46 93 57Q115 52 119 63L100 85C124 105 142 146 113 161Q79 175 36 161C4 148 23 108 51 86Z"
      />
      <path
        fill="#aa213e"
        stroke="none"
        d="M95 91C109 113 112 141 80 151Q47 161 24 145Q36 168 93 163Q151 159 95 91"
      />
      <path
        fill="#681b36"
        d="M35 62Q72 78 118 63Q103 52 91 57Q77 47 61 59Q46 52 35 62Z"
      />
      <path
        d="M50 69L60 84M91 68L85 82M57 87L47 104M89 87L98 105"
        fill="none"
        stroke="#92243c"
      />
      <path
        fill="#ffca4e"
        d="M49 80Q73 85 100 79Q108 82 101 89Q74 94 48 89Q42 84 49 80Z"
      />
      <path
        d="M50 85Q20 64 23 83Q24 95 50 85Q29 91 40 109M49 87Q53 99 45 103"
        fill="none"
        stroke="#ffce55"
        strokeWidth="4"
      />
      <Snowflake x={65} y={124} size={1.22} />
      <Ticket
        color="#3566ac"
        transform="translate(86 85) rotate(-12)"
        rows={[
          [4, 0, 22, 0, 41, 0, 61, 0, 82],
          [0, 15, 0, 36, 0, 53, 65, 72, 0],
          [9, 0, 28, 0, 0, 58, 0, 79, 89],
        ]}
      />
      <Ticket
        color="#16816c"
        transform="translate(112 104) rotate(8)"
        rows={[
          [3, 0, 0, 32, 44, 0, 64, 75, 0],
          [0, 12, 25, 0, 0, 51, 68, 0, 83],
          [7, 19, 0, 38, 0, 59, 0, 0, 90],
        ]}
      />
      {(
        [
          [71, 48, '#ffbf39', '24'],
          [154, 47, '#ec4f50', '90'],
          [94, 160, '#ffbf39', '7'],
        ] as const
      ).map(([x, y, color, n]) => (
        <g
          key={n}
          transform={`translate(${x} ${y}) rotate(${n === '90' ? 12 : -12})`}
        >
          <circle r="20" fill={color} />
          <circle r="13" fill="#fff9e5" stroke="none" />
          <path d="M-13-10Q-10-15-5-16" stroke="white" fill="none" />
          <text
            y="5"
            fontSize="15"
            fontWeight="900"
            stroke="none"
            textAnchor="middle"
            fill="#2d1b29"
          >
            {n}
          </text>
        </g>
      ))}
    </svg>
  )
}
