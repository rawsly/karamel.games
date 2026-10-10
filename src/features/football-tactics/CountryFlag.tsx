import { countryFlag } from '../../shared/footballTeam'

export function CountryFlag({ country }: Readonly<{ country?: string }>) {
  const flag = countryFlag(country)
  if (!flag) return null
  const subdivisions: Record<string, string> = {
    England: 'gb-eng',
    Scotland: 'gb-sct',
    Wales: 'gb-wls',
  }
  const code =
    subdivisions[country ?? ''] ??
    [...flag]
      .map((letter) => String.fromCharCode(letter.codePointAt(0)! - 127397))
      .join('')
      .toLowerCase()
  return (
    <img
      key={code}
      className="tactics-country-flag"
      src={`https://media.api-sports.io/flags/${code}.svg`}
      alt={country}
      referrerPolicy="no-referrer"
      onError={(event) => {
        event.currentTarget.hidden = true
      }}
    />
  )
}
