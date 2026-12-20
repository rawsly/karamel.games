import { Children, useEffect, useRef, type ReactNode } from 'react'

/** Natural-height cards with source-order navigation and a plain-grid fallback. */
export function FeatureGrid({ children }: Readonly<{ children: ReactNode }>) {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const item = entry.target.parentElement
        if (item) {
          const height =
            entry.borderBoxSize[0]?.blockSize ??
            (entry.target as HTMLElement).offsetHeight
          item.style.gridRowEnd = `span ${Math.ceil((height + 28) / 8)}`
        }
      }
      grid.dataset.masonry = 'true'
    })
    for (const item of grid.children) {
      if (item.firstElementChild) observer.observe(item.firstElementChild)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={gridRef} className="home-feature-grid">
      {Children.map(
        children,
        (child) => child && <div className="home-feature-item">{child}</div>,
      )}
    </div>
  )
}
