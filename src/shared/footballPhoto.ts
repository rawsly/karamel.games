/** Only provider-hosted player portraits may be requested by the browser. */
export function footballPhoto(value: unknown): string | undefined {
  return typeof value === 'string' &&
    /^https:\/\/media\.api-sports\.io\/football\/players\/[1-9]\d*\.png$/.test(
      value,
    )
    ? value
    : undefined
}
