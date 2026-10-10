import { normalizeFootballNames } from '../../shared/footballText'
import { footballPhoto } from '../../shared/footballPhoto'
import { footballTeam, type TeamDetails } from '../../shared/footballTeam'
import {
  footballAppearance,
  type TeamAppearance,
} from '../../shared/footballAppearance'
export type SquadPlayer = Readonly<{
  id: number
  name: string
  number: number | null
  position: string
  photo?: string
}>
export type Club = Readonly<
  { id: number; name: string; country: string } & TeamDetails
>
export type Squad = Readonly<{
  provider: 'API-Football'
  fetchedAt: string
  cached: boolean
  stale?: boolean
  team: ({ id: number; name: string } & TeamAppearance & TeamDetails) | null
  players: SquadPlayer[]
}>
export class SquadError extends Error {
  readonly code: string
  constructor(code: string) {
    super('Squad request failed')
    this.code = code
  }
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}
function isName(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 120
}
export function parseClubs(data: unknown): Club[] {
  data = normalizeFootballNames(data)
  if (!isRecord(data) || !Array.isArray(data.teams) || data.teams.length > 50)
    throw new SquadError('upstream_failed')
  return data.teams.map((club: unknown) => {
    if (
      !isRecord(club) ||
      !isId(club.id) ||
      !isName(club.name) ||
      typeof club.country !== 'string'
    )
      throw new SquadError('upstream_failed')
    return {
      id: club.id,
      name: club.name,
      country: club.country,
      ...footballTeam(club),
    }
  })
}
export function parseSquad(data: unknown): Squad {
  data = normalizeFootballNames(data)
  if (
    !isRecord(data) ||
    data.provider !== 'API-Football' ||
    typeof data.fetchedAt !== 'string' ||
    !Number.isFinite(Date.parse(data.fetchedAt)) ||
    typeof data.cached !== 'boolean' ||
    (data.stale !== undefined && typeof data.stale !== 'boolean') ||
    !Array.isArray(data.players) ||
    data.players.length > 200
  )
    throw new SquadError('upstream_failed')
  const team = data.team
  if (
    team !== null &&
    (!isRecord(team) || !isId(team.id) || !isName(team.name))
  )
    throw new SquadError('upstream_failed')
  const players = parsePlayers(data.players)
  if (team === null && players.length) throw new SquadError('upstream_failed')
  return {
    provider: 'API-Football',
    fetchedAt: data.fetchedAt,
    cached: data.cached,
    ...(data.stale === undefined ? {} : { stale: data.stale }),
    team:
      team === null
        ? null
        : {
            id: team.id as number,
            name: team.name as string,
            ...footballAppearance(team),
            ...footballTeam(team),
          },
    players,
  }
}
export async function requestSquadData(
  path: string,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(path, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new SquadError(
      response.status === 429
        ? 'rate_limited'
        : response.status === 503
          ? 'unavailable'
          : 'upstream_failed',
    )
  return response.json() as Promise<unknown>
}

function parsePlayers(values: unknown[]): SquadPlayer[] {
  const ids = new Set<number>()
  const players = values.map((player: unknown) => {
    if (
      !isRecord(player) ||
      !isId(player.id) ||
      ids.has(player.id) ||
      !isName(player.name) ||
      typeof player.position !== 'string' ||
      (player.number !== null && (!isId(player.number) || player.number > 99))
    )
      throw new SquadError('upstream_failed')
    ids.add(player.id)
    return {
      id: player.id,
      name: player.name,
      photo: footballPhoto(player.photo),
      number: player.number,
      position: player.position,
    }
  })
  return players
}
export function parsePlayerSearch(data: unknown): {
  players: SquadPlayer[]
  page: number
  hasMore: boolean
  cached: boolean
  stale: boolean
  fetchedAt: string
} {
  data = normalizeFootballNames(data)
  if (
    !isRecord(data) ||
    data.provider !== 'API-Football' ||
    !Array.isArray(data.players) ||
    data.players.length > 250 ||
    !isId(data.page) ||
    typeof data.hasMore !== 'boolean' ||
    typeof data.cached !== 'boolean' ||
    (data.stale !== undefined && typeof data.stale !== 'boolean') ||
    typeof data.fetchedAt !== 'string' ||
    !Number.isFinite(Date.parse(data.fetchedAt))
  )
    throw new SquadError('upstream_failed')
  return {
    players: parsePlayers(data.players),
    page: data.page,
    hasMore: data.hasMore,
    cached: data.cached,
    stale: data.stale === true,
    fetchedAt: data.fetchedAt,
  }
}
