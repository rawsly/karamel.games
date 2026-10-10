import { useState } from 'react'
import { footballPhoto } from '../../shared/footballPhoto'
import { footballAppearance } from '../../shared/footballAppearance'

export function PlayerPortrait({
  photo,
  name,
  number,
  marker = false,
  jersey,
}: Readonly<{
  photo?: string
  name: string
  number?: number | null
  marker?: boolean
  jersey?: string
}>) {
  const source =
    (marker ? footballAppearance({ jersey }).jersey : undefined) ??
    footballPhoto(photo)
  const [failed, setFailed] = useState<string>()
  const fallback =
    number ??
    (name
      .trim()
      .split(/\s+/)
      .map((part) => Array.from(part)[0])
      .slice(0, 2)
      .join('')
      .toLocaleUpperCase() ||
      '?')
  return (
    <span
      className={
        marker
          ? 'tactics-portrait tactics-portrait--marker'
          : 'tactics-portrait'
      }
      aria-hidden="true"
    >
      {source && failed !== source ? (
        <img
          src={source}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          loading={marker ? 'eager' : 'lazy'}
          onError={() => setFailed(source)}
        />
      ) : (
        <span>{fallback}</span>
      )}
    </span>
  )
}
