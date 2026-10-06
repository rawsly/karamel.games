export function DragPlayerPreview({
  name,
  x,
  y,
}: Readonly<{ name: string; x: number; y: number }>) {
  return (
    <div
      className="tactics-roster-drag-preview"
      aria-hidden="true"
      style={{
        left: Math.max(8, Math.min(window.innerWidth - 210, x + 14)),
        top: Math.max(8, Math.min(window.innerHeight - 60, y + 14)),
      }}
    >
      {name}
    </div>
  )
}
