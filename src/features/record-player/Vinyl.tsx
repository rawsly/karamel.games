import type { CSSProperties } from 'react'
import type { RecordTrack } from './records'

export function Vinyl({
  record,
  spinning = false,
}: Readonly<{ record: RecordTrack; spinning?: boolean }>) {
  return (
    <span
      aria-hidden="true"
      className={`vinyl ${spinning ? 'vinyl-spinning' : ''}`}
      style={{ '--label-color': record.color } as CSSProperties}
    >
      <span className="vinyl-label">
        <span className="vinyl-label-brand">KARAMEL</span>
        <strong>{record.title}</strong>
        <span>{record.composer}</span>
        <span className="vinyl-hole" />
        <span className="vinyl-label-bottom">33⅓ RPM · SIDE A</span>
      </span>
    </span>
  )
}
