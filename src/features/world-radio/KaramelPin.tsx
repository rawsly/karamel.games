export function KaramelPin({
  className = '',
}: Readonly<{ className?: string }>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <path
        d="M32 60 22 46h20Z"
        fill="#f5a623"
        stroke="#2d1b29"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M12 28 9 7l17 10c4-1 8-1 12 0L55 7l-3 21c9 21-4 27-20 27S7 49 12 28Z"
        fill="#f5b54f"
        stroke="#2d1b29"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="m14 14 3 13 7-7Zm36 0-3 13-7-7Z" fill="#ec9985" />
      <ellipse cx="32" cy="40" rx="14" ry="10" fill="#fff0d4" />
      <path
        d="m28 19 4 5 4-5M23 31h1m16 0h1"
        stroke="#6f3e27"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="m28 37 4 4 4-4Z" fill="#a75d65" />
      <path
        d="M32 41v3m0-1q-5 5-8 0m8 0q5 5 8 0M11 36l9 2m-9 6 9-2m24-4 9-2m-9 6 9 2"
        stroke="#6f3e27"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
