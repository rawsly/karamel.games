type IconName =
  | 'previous'
  | 'play'
  | 'pause'
  | 'next'
  | 'repeat'
  | 'loading'
  | 'music'
  | 'shuffle'

export function RecordIcon({ name }: Readonly<{ name: IconName }>) {
  return (
    <svg
      className="record-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'play' && (
        <path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none" />
      )}
      {name === 'pause' && (
        <>
          <rect
            x="6"
            y="5"
            width="4"
            height="14"
            rx="1"
            fill="currentColor"
            stroke="none"
          />
          <rect
            x="14"
            y="5"
            width="4"
            height="14"
            rx="1"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}
      {name === 'previous' && (
        <>
          <path d="M6 5v14" />
          <path d="m18 5-10 7 10 7Z" fill="currentColor" stroke="none" />
        </>
      )}
      {name === 'next' && (
        <>
          <path d="M18 5v14" />
          <path d="m6 5 10 7-10 7Z" fill="currentColor" stroke="none" />
        </>
      )}
      {name === 'repeat' && (
        <>
          <path d="m16 3 4 4-4 4M20 7H8a4 4 0 0 0-4 4m4 10-4-4 4-4m-4 4h12a4 4 0 0 0 4-4" />
        </>
      )}
      {name === 'loading' && (
        <>
          <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </>
      )}
      {name === 'shuffle' && (
        <path d="M4 6h2c4 0 8 12 12 12h2m-4-4 4 4-4 4M4 18h2c2 0 4-3 5-6m2-3c2-2 3-3 5-3h2m-4-4 4 4-4 4" />
      )}
      {name === 'music' && (
        <>
          <path d="M9 17V6l10-2v11M9 9l10-2" />
          <ellipse cx="6" cy="17" rx="3" ry="2" />
          <ellipse cx="16" cy="15" rx="3" ry="2" />
        </>
      )}
    </svg>
  )
}
