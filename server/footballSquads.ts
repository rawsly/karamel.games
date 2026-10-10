import { normalizeFootballNames } from '../src/shared/footballText.ts'
import { footballPhoto } from '../src/shared/footballPhoto.ts'
import { footballAppearance } from '../src/shared/footballAppearance.ts'
import { footballTeam } from '../src/shared/footballTeam.ts'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createFootballStore } from './footballStore.ts'
import { observeRequest, requestRoute, type ServerLogger } from './logging.ts'

type Result = { status: number; body: Record<string, unknown> }
type Options = {
  logger?: ServerLogger
  key?: string
  fetcher?: typeof fetch
  now?: () => number
  dailyBudget?: number
  databasePath?: string
  squadTtlMs?: number
}
const error = (status: number, code: string): Result => ({
  status,
  body: { error: code },
})
const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid record')
  return value as Record<string, unknown>
}
const id = (value: unknown): number => {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0)
    throw new Error('Invalid id')
  return value
}
const text = (value: unknown, max = 120): string => {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.length > max ||
    [...value].some((character) => character.charCodeAt(0) < 32)
  )
    throw new Error('Invalid text')
  return value.trim()
}

async function boundedJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('Missing body')
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 256 * 1024) throw new Error('Response too large')
      chunks.push(value)
    }
  } finally {
    await reader.cancel().catch(() => undefined)
  }
  const buffer = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    buffer.set(chunk, offset)
    offset += chunk.length
  }
  return JSON.parse(new TextDecoder().decode(buffer)) as unknown
}

export function createFootballService(options: Options = {}) {
  const now = options.now ?? Date.now
  const fetcher = options.fetcher ?? fetch
  const store = createFootballStore(options.databasePath)
  const pending = new Map<string, Promise<Result>>()
  const failures = new Map<string, { until: number; result: Result }>()
  const squadTtl = options.squadTtlMs ?? 7 * 86400000
  const budget = options.dailyBudget ?? 80
  if (
    !Number.isSafeInteger(squadTtl) ||
    squadTtl < 1 ||
    squadTtl > 30 * 86400000 ||
    !Number.isInteger(budget) ||
    budget < 1 ||
    budget > 100
  ) {
    store.close()
    throw new Error('Invalid football cache configuration')
  }

  async function getRaw(path: string, requestId?: string): Promise<Result> {
    const route = requestRoute(path)
    function diagnostic(
      reason: NonNullable<Parameters<ServerLogger['warn']>[1]>['reason'],
      status: number,
      upstreamStatus?: number,
    ) {
      const fields = { reason, status, upstreamStatus, route, requestId }
      if (status >= 400) options.logger?.warn('football_outcome', fields)
      else options.logger?.debug('football_outcome', fields)
    }
    const url = new URL(path, 'http://local')
    const isSearch = url.pathname === '/api/football/teams'
    const isPlayerSearch = url.pathname === '/api/football/players'
    const searches = isSearch || isPlayerSearch
    const page = url.searchParams.get('page') ?? '1'
    if (!searches && url.pathname !== '/api/football/squad')
      return error(404, 'not_found')
    const parameter = searches ? 'search' : 'team'
    const value =
      url.searchParams.get(parameter)?.trim().normalize('NFKC') ?? ''
    if (
      url.searchParams.getAll(parameter).length !== 1 ||
      [...url.searchParams.keys()].some(
        (key) =>
          key !== parameter &&
          !(isSearch && key === 'scope') &&
          !(isPlayerSearch && key === 'page'),
      ) ||
      (url.searchParams.has('scope') &&
        (!isSearch ||
          url.searchParams.getAll('scope').length !== 1 ||
          url.searchParams.get('scope') !== 'provider')) ||
      (isPlayerSearch &&
        (!/^[1-9]\d{0,3}$/.test(page) ||
          url.searchParams.getAll('page').length > 1 ||
          value.length < 4)) ||
      (searches
        ? !/^[\p{L}\p{N} .'-]{3,60}$/u.test(value)
        : !/^[1-9]\d{0,8}$/.test(value))
    )
      return error(400, 'invalid_request')
    if (isSearch && !url.searchParams.has('scope')) {
      const local = store.search(value)
      if (local.teams.length) {
        diagnostic('cache_hit', 200)
        return {
          status: 200,
          body: {
            provider: 'API-Football',
            teams: local.teams,
            local: true,
            cached: true,
            fetchedAt: new Date(local.fetched).toISOString(),
          },
        }
      }
    }
    const target = new URL(
      isSearch
        ? '/teams'
        : isPlayerSearch
          ? '/players/profiles'
          : '/players/squads',
      'https://v3.football.api-sports.io',
    )
    target.searchParams.set(
      parameter,
      searches
        ? (isPlayerSearch ? value.split(/\s+/).at(-1)! : value)
            .toLocaleLowerCase('en-US')
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .replace(/ı/g, 'i')
        : value,
    )
    if (isPlayerSearch) target.searchParams.set('page', page)
    const key = target.toString()
    const time = now()
    const cacheKey = isPlayerSearch ? `profiles-full-name-v1:${key}` : key
    const saved = store.read(cacheKey)
    const fallback = (failure: Result): Result => {
      if (saved) diagnostic('stale_cache', 200)
      return saved
        ? { status: 200, body: { ...saved.body, cached: true, stale: true } }
        : failure
    }
    const ttl = isSearch ? 86400000 : isPlayerSearch ? 7 * 86400000 : squadTtl
    if (saved && Math.min(saved.expires, saved.fetched + ttl) > time) {
      diagnostic('cache_hit', 200)
      return {
        status: 200,
        body: { ...saved.body, cached: true, stale: false },
      }
    }
    if (!options.key) {
      diagnostic('missing_key', 503)
      return fallback(error(503, 'unavailable'))
    }
    const recentFailure = failures.get(key)
    if (recentFailure && recentFailure.until > time) {
      diagnostic('cooldown', recentFailure.result.status)
      return fallback(recentFailure.result)
    }
    failures.delete(key)
    const existing = pending.get(key)
    if (existing) return existing
    if (!store.reserve(time, budget)) {
      const status = store.blockedStatus(time) ?? 429
      diagnostic('local_limit', status)
      return fallback(
        error(
          status,
          status === 429
            ? 'rate_limited'
            : status === 503
              ? 'unavailable'
              : 'upstream_failed',
        ),
      )
    }
    const operation = (async (): Promise<Result> => {
      try {
        const response = await fetcher(key, {
          headers: { 'x-apisports-key': options.key! },
          signal: AbortSignal.timeout(10000),
          redirect: 'error',
        })
        if (response.status === 429) {
          diagnostic('provider_quota', 429, response.status)
          store.block(now() + 300000)
          return fallback(error(429, 'rate_limited'))
        }
        if (response.status === 401 || response.status === 403) {
          diagnostic('provider_auth', 503, response.status)
          store.block(now() + 300000, 503)
          return fallback(error(503, 'unavailable'))
        }
        if (!response.ok) {
          diagnostic('provider_http', 502, response.status)
          return fallback(error(502, 'upstream_failed'))
        }
        const data = record(normalizeFootballNames(await boundedJson(response)))
        if (!data.errors || typeof data.errors !== 'object')
          throw new Error('Invalid errors')
        if (Object.keys(data.errors).length) {
          const values = Object.values(data.errors as Record<string, unknown>)
          const limited = values.some(
            (v) => typeof v === 'string' && /limit|quota|requests/i.test(v),
          )
          if (limited) store.block(now() + 300000, 429)
          diagnostic(
            limited ? 'provider_quota' : 'provider_payload',
            limited ? 429 : 502,
            response.status,
          )
          return fallback(
            limited
              ? error(429, 'rate_limited')
              : error(502, 'upstream_failed'),
          )
        }
        if (!Array.isArray(data.response) || data.response.length > 1000)
          throw new Error('Invalid response')
        const base = {
          provider: 'API-Football',
          fetchedAt: new Date(now()).toISOString(),
          cached: false,
          stale: false,
        }
        let body: Record<string, unknown>
        if (isSearch) {
          body = {
            ...base,
            teams: data.response.slice(0, 50).map((item: unknown) => {
              const team = record(record(item).team)
              return {
                id: id(team.id),
                name: text(team.name),
                ...footballTeam({
                  ...team,
                  stadium:
                    record(item).venue && typeof record(item).venue === 'object'
                      ? record(record(item).venue).name
                      : undefined,
                }),
                country:
                  typeof team.country === 'string' ? text(team.country) : '',
              }
            }),
          }
        } else if (isPlayerSearch) {
          const paging = record(data.paging)
          if (
            paging.current !== Number(page) ||
            !Number.isSafeInteger(paging.total) ||
            (paging.total as number) < Number(page) ||
            data.response.length > 250
          )
            throw new Error('Invalid paging')
          const ids = new Set<number>()
          body = {
            ...base,
            page: Number(page),
            hasMore: (paging.total as number) > Number(page),
            players: data.response.map((item: unknown) => {
              const player = record(record(item).player),
                playerId = id(player.id)
              if (ids.has(playerId)) throw new Error('Duplicate player')
              ids.add(playerId)
              return {
                id: playerId,
                name:
                  typeof player.firstname === 'string' &&
                  player.firstname.trim() &&
                  typeof player.lastname === 'string' &&
                  player.lastname.trim()
                    ? text(
                        `${player.firstname.trim()} ${player.lastname.trim()}`,
                      )
                    : text(player.name),
                photo: footballPhoto(player.photo),
                number: null,
                position: '',
              }
            }),
          }
        } else if (data.response.length === 0) {
          body = { ...base, team: null, players: [] }
        } else {
          if (data.response.length !== 1) throw new Error('Unexpected teams')
          const squad = record(data.response[0]),
            team = record(squad.team)
          if (
            id(team.id) !== Number(value) ||
            !Array.isArray(squad.players) ||
            squad.players.length > 200
          )
            throw new Error('Invalid squad')
          const ids = new Set<number>()
          const players = squad.players.map((item: unknown) => {
            const player = record(item),
              playerId = id(player.id)
            if (ids.has(playerId)) throw new Error('Duplicate player')
            ids.add(playerId)
            return {
              id: playerId,
              name: text(player.name),
              photo: footballPhoto(player.photo),
              number:
                typeof player.number === 'number' &&
                Number.isInteger(player.number) &&
                player.number > 0 &&
                player.number < 100
                  ? player.number
                  : null,
              position:
                typeof player.position === 'string'
                  ? text(player.position, 60)
                  : '',
            }
          })
          body = {
            ...base,
            team: {
              id: id(team.id),
              name: text(team.name),
              ...footballAppearance(team),
              ...footballTeam(team),
            },
            players,
          }
        }
        const result = {
          status: 200,
          body: normalizeFootballNames(body) as Record<string, unknown>,
        }
        const empty = isSearch
          ? (body.teams as unknown[]).length === 0
          : (body.players as unknown[]).length === 0
        if (
          !searches &&
          empty &&
          saved &&
          (saved.body.players as unknown[]).length
        ) {
          return fallback(error(502, 'upstream_failed'))
        }
        body = normalizeFootballNames(body) as Record<string, unknown>
        store.save(cacheKey, body, now(), now() + (empty ? 3600000 : ttl))
        diagnostic('provider_success', 200, response.status)
        return result
      } catch {
        diagnostic('provider_failure', 502)
        return fallback(error(502, 'upstream_failed'))
      }
    })()
    pending.set(key, operation)
    try {
      const result = await operation
      if (result.status === 502 || result.body.stale === true) {
        for (const [failedKey, failure] of failures)
          if (failure.until <= now()) failures.delete(failedKey)
        if (failures.size >= 1000)
          failures.delete(failures.keys().next().value!)
        failures.set(key, {
          until: now() + 300000,
          result: error(502, 'upstream_failed'),
        })
      }
      return result
    } finally {
      pending.delete(key)
    }
  }

  async function handle(
    request: IncomingMessage,
    response: ServerResponse,
    context?: { requestId: string; route: string },
  ): Promise<boolean> {
    if (!request.url?.startsWith('/api/football/')) return false
    const observed =
      context ??
      (options.logger
        ? observeRequest(request, response, options.logger)
        : undefined)
    const result =
      request.method === 'GET'
        ? await get(request.url, observed?.requestId)
        : error(405, 'method_not_allowed')
    response.writeHead(result.status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(result.status === 429 ? { 'Retry-After': '300' } : {}),
    })
    response.end(JSON.stringify(result.body))
    return true
  }
  async function get(path: string, requestId?: string): Promise<Result> {
    const result = await getRaw(path, requestId)
    const url = new URL(path, 'http://local')
    const normalize = (value: string) =>
      value
        .toLocaleLowerCase('en-US')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/ı/g, 'i')
    const tokens = normalize(
      url.searchParams.get('search')?.trim() ?? '',
    ).split(/\s+/)
    if (
      url.pathname !== '/api/football/players' ||
      tokens.length < 2 ||
      result.status !== 200 ||
      !Array.isArray(result.body.players)
    )
      return result
    return {
      ...result,
      body: {
        ...result.body,
        players: result.body.players.filter((value: unknown) => {
          const player = record(value)
          return (
            typeof player.name === 'string' &&
            tokens.every((token) =>
              normalize(player.name as string).includes(token),
            )
          )
        }),
      },
    }
  }
  return { get, handle, close: store.close }
}
