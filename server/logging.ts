import { randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'

type Level = 'debug' | 'info' | 'warn' | 'error'
type Event =
  | 'server_started'
  | 'server_stopping'
  | 'server_stopped'
  | 'server_failed'
  | 'http_request'
  | 'http_failed'
  | 'football_outcome'
type Reason =
  | 'missing_key'
  | 'cache_hit'
  | 'stale_cache'
  | 'provider_success'
  | 'provider_auth'
  | 'provider_quota'
  | 'provider_http'
  | 'provider_payload'
  | 'provider_failure'
  | 'local_limit'
  | 'cooldown'
  | 'startup'
  | 'uncaught_exception'
  | 'unhandled_rejection'
type Fields = {
  requestId?: string
  route?: string
  status?: number
  upstreamStatus?: number
  durationMs?: number
  reason?: Reason
  errorCode?: string
}
const levels = { debug: 10, info: 20, warn: 30, error: 40, silent: Infinity }
const reasons: Reason[] = [
  'missing_key',
  'cache_hit',
  'stale_cache',
  'provider_success',
  'provider_auth',
  'provider_quota',
  'provider_http',
  'provider_payload',
  'provider_failure',
  'local_limit',
  'cooldown',
  'startup',
  'uncaught_exception',
  'unhandled_rejection',
]
const routes = [
  'football_teams',
  'football_squad',
  'football_players',
  'health',
  'other',
]

export function requestRoute(url: string | undefined): string {
  const path = url?.split('?')[0]
  return path === '/api/football/teams'
    ? 'football_teams'
    : path === '/api/football/squad'
      ? 'football_squad'
      : path === '/api/football/players'
        ? 'football_players'
        : path === '/healthz'
          ? 'health'
          : 'other'
}

export function safeErrorCode(error: unknown): string | undefined {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? error.code
      : undefined
  return typeof code === 'string' &&
    [
      'EACCES',
      'ENOENT',
      'EADDRINUSE',
      'SQLITE_ERROR',
      'ERR_SQLITE_ERROR',
      'ENOSPC',
      'EROFS',
    ].includes(code)
    ? code
    : undefined
}

export function createServerLogger(
  options: {
    level?: string
    version?: string
    write?: (line: string) => void
  } = {},
) {
  const threshold = Object.hasOwn(levels, options.level ?? '')
    ? levels[options.level as keyof typeof levels]
    : levels.info
  const version = /^[a-f0-9]{6,40}$/i.test(options.version ?? '')
    ? options.version
    : 'development'
  const write = options.write ?? ((line) => process.stdout.write(line + '\n'))
  function log(level: Level, event: Event, fields: Fields = {}) {
    if (levels[level] < threshold) return
    const safe: Fields = {}
    if (/^[a-f0-9-]{36}$/i.test(fields.requestId ?? ''))
      safe.requestId = fields.requestId
    if (routes.includes(fields.route ?? '')) safe.route = fields.route
    if (reasons.includes(fields.reason!)) safe.reason = fields.reason
    for (const field of ['status', 'upstreamStatus'] as const)
      if (
        Number.isInteger(fields[field]) &&
        fields[field]! >= 100 &&
        fields[field]! <= 599
      )
        safe[field] = fields[field]
    if (Number.isFinite(fields.durationMs) && fields.durationMs! >= 0)
      safe.durationMs = Math.round(fields.durationMs!)
    const code = safeErrorCode({ code: fields.errorCode })
    if (code) safe.errorCode = code
    write(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        service: 'backend',
        version,
        event,
        ...safe,
      }),
    )
  }
  return {
    debug: (event: Event, fields?: Fields) => log('debug', event, fields),
    info: (event: Event, fields?: Fields) => log('info', event, fields),
    warn: (event: Event, fields?: Fields) => log('warn', event, fields),
    error: (event: Event, fields?: Fields) => log('error', event, fields),
  }
}
export type ServerLogger = ReturnType<typeof createServerLogger>

export function observeRequest(
  request: IncomingMessage,
  response: ServerResponse,
  logger: ServerLogger,
) {
  const requestId = randomUUID()
  const route = requestRoute(request.url)
  const start = performance.now()
  response.setHeader('X-Request-ID', requestId)
  response.once('finish', () => {
    const fields = {
      requestId,
      route,
      status: response.statusCode,
      durationMs: performance.now() - start,
    }
    if (response.statusCode >= 500) logger.warn('http_request', fields)
    else if (route !== 'health') logger.info('http_request', fields)
    else logger.debug('http_request', fields)
  })
  return { requestId, route }
}
