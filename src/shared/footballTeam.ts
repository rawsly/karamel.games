export type TeamDetails = Readonly<{
  country?: string
  logo?: string
  stadium?: string
}>

export function footballTeam(value: Record<string, unknown>): TeamDetails {
  const bounded = (value: unknown) =>
    typeof value === 'string' && value.trim().length > 0 && value.length <= 120
      ? value.trim()
      : undefined
  const country = bounded(value.country),
    stadium = bounded(value.stadium)
  const logo =
    typeof value.logo === 'string' &&
    /^https:\/\/media\.api-sports\.io\/football\/teams\/[1-9]\d*\.png$/.test(
      value.logo,
    )
      ? value.logo
      : undefined
  return {
    ...(country ? { country } : {}),
    ...(logo ? { logo } : {}),
    ...(stadium ? { stadium } : {}),
  }
}

const countries = new Intl.DisplayNames(['en'], { type: 'region' })
export function countryFlag(country: string | undefined): string {
  if (!country) return ''
  const aliases: Record<string, string> = {
    Turkey: 'TR',
    Türkiye: 'TR',
    England: 'GB',
    Scotland: 'GB',
    Wales: 'GB',
    'Northern-Ireland': 'GB',
    USA: 'US',
    'South-Korea': 'KR',
    'Ivory-Coast': 'CI',
  }
  let code = aliases[country]
  if (!code) {
    for (let a = 65; a <= 90 && !code; a++)
      for (let b = 65; b <= 90 && !code; b++) {
        const candidate = String.fromCharCode(a, b)
        if (
          countries.of(candidate)?.toLowerCase() ===
          country.replaceAll('-', ' ').toLowerCase()
        )
          code = candidate
      }
  }
  return code
    ? [...code]
        .map((letter) => String.fromCodePoint(letter.charCodeAt(0) + 127397))
        .join('')
    : ''
}
