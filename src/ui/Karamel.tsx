type KaramelProps = Readonly<{
  className?: string
}>

export function Karamel({ className }: KaramelProps) {
  return (
    <svg
      viewBox="0 0 240 220"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M183 156c35-2 48-26 37-47-6-11-19-14-27-6-7 7-4 18 4 21"
        fill="none"
        stroke="#2d1b29"
        strokeLinecap="round"
        strokeWidth="14"
      />
      <ellipse
        cx="128"
        cy="164"
        rx="70"
        ry="45"
        fill="#f5a623"
        stroke="#2d1b29"
        strokeWidth="5"
      />
      <path
        d="M76 105 69 42l37 26c9-4 37-4 46 0l36-27-5 65"
        fill="#f5a623"
        stroke="#2d1b29"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path d="m78 57 20 14-16 15Z" fill="#f98ca7" />
      <path d="m177 56-18 15 16 15Z" fill="#f98ca7" />
      <rect
        x="72"
        y="64"
        width="111"
        height="91"
        rx="48"
        fill="#f5a623"
        stroke="#2d1b29"
        strokeWidth="5"
      />
      <path
        d="M100 88c7-5 14-5 21 0m23 0c7-5 14-5 21 0"
        fill="none"
        stroke="#2d1b29"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <circle cx="111" cy="102" r="5" fill="#2d1b29" />
      <circle cx="154" cy="102" r="5" fill="#2d1b29" />
      <path
        d="m127 115 6 5 6-5"
        fill="#f98ca7"
        stroke="#2d1b29"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path
        d="M133 121c-1 10-14 12-18 4m18-4c1 10 14 12 18 4"
        fill="none"
        stroke="#2d1b29"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M98 117H61m38 10-34 9m102-19h36m-36 10 34 9"
        fill="none"
        stroke="#2d1b29"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M105 151v46m48-46v46"
        fill="none"
        stroke="#2d1b29"
        strokeLinecap="round"
        strokeWidth="18"
      />
      <path
        d="M93 199h24m24 0h24"
        fill="none"
        stroke="#fff9ed"
        strokeLinecap="round"
        strokeWidth="10"
      />
      <path
        d="M103 73c4 8 5 15 2 23m25-29c3 7 3 14 0 22m27-15c-5 7-6 14-3 21"
        fill="none"
        stroke="#d97a10"
        strokeLinecap="round"
        strokeWidth="5"
      />
    </svg>
  )
}
