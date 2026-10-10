export type TeamAppearance = { colors?: { primary: string }; jersey?: string }

/** Optional appearance only; a club badge is never treated as a jersey. */
export function footballAppearance(value: unknown): TeamAppearance {
  if (!value || typeof value !== 'object') return {}
  const team = value as Record<string, unknown>
  const colors = team.colors as Record<string, unknown> | undefined
  const primary = colors?.primary
  const jersey = team.jersey
  return {
    ...(typeof primary === 'string' && /^#[0-9a-f]{6}$/i.test(primary)
      ? { colors: { primary } }
      : {}),
    ...(typeof jersey === 'string' &&
    /^https:\/\/media\.api-sports\.io\/football\/jerseys\/[1-9]\d*\.png$/.test(
      jersey,
    )
      ? { jersey }
      : {}),
  }
}
