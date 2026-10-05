import { useEffect, useMemo, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import { getCountryName } from './globeLayout'
import type { RadioStation } from './radioStations'

export function StationSearch({
  stations,
  language,
  onClose,
  onSelect,
}: Readonly<{
  stations: readonly RadioStation[]
  language: Language
  onClose: () => void
  onSelect: (station: RadioStation) => void
}>) {
  const copy = translations[language].worldRadio
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const terms = query.trim().toLocaleLowerCase(language).split(/\s+/)
    return stations.filter((station) => {
      const text = [
        station.name,
        station.city,
        station.region,
        station.country,
        station.countryCode,
        getCountryName(station.countryCode, language),
      ]
        .join(' ')
        .toLocaleLowerCase(language)
      return terms.every((term) => text.includes(term))
    })
  }, [query, stations, language])

  useEffect(() => {
    const opener = document.activeElement
    const dialog = dialogRef.current!
    dialog.showModal()
    inputRef.current?.focus()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={copy.searchStations}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const controls =
          event.currentTarget.querySelectorAll<HTMLElement>('button, input')
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-auto max-h-[85svh] w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-3xl border border-caramel/40 bg-[#0b1230] p-5 text-white shadow-2xl backdrop:bg-black/70"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-black">{copy.searchStations}</h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-full border border-white/30 px-4 focus-visible:ring-4 focus-visible:ring-caramel"
        >
          {copy.closeSearch}
        </button>
      </div>
      <label className="block font-bold" htmlFor="radio-search">
        {copy.searchLabel}
      </label>
      <input
        ref={inputRef}
        id="radio-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mt-2 mb-3 w-full rounded-xl border border-white/30 bg-white/10 p-3 focus-visible:ring-4 focus-visible:ring-caramel"
      />
      <p className="mb-3 text-sm text-white/70">{copy.searchScope}</p>
      <div className="max-h-[45svh] overflow-y-auto">
        {results.length === 0 ? (
          <p role="status">{copy.searchEmpty}</p>
        ) : (
          <ul className="space-y-2">
            {results.map((station) => (
              <li key={station.id}>
                <button
                  type="button"
                  aria-label={copy.searchListen(station.name)}
                  onClick={() => {
                    onClose()
                    onSelect(station)
                  }}
                  className="w-full rounded-xl border border-white/20 p-3 text-left hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-caramel"
                >
                  <span className="block font-black">{station.name}</span>
                  <span className="text-sm text-white/70">
                    {[
                      station.city || station.region,
                      getCountryName(station.countryCode, language),
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  )
}
