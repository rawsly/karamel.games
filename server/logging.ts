import { randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'

type Level = 'debug' | 'info' | 'warn' | 'error'
type Event =
  | 'server_started'
  | 'server_stopping'
  | 'server_stopped'
  | 'server_failed'
  | 'http_request'
type Reason = 'startup' | 'uncaught_exception' | 'unhandled_rejection'
type Fields = {
  requestId?: string
  route?: string
  status?: number
  durationMs?: number
  reason?: Reason
  errorCode?: string
}
const levels = { debug: 10, info: 20, warn: 30, error: 40, silent: Infinity }
const reasons: Reason[] = [
  'startup',
  'uncaught_exception',
  'unhandled_rejection',
]
const routes = ['health', 'other']
function requestRoute(url: string | undefined) {
  return url?.split('?')[0] === '/healthz' ? 'health' : 'other'
}

export function safeErrorCode(error: unknown): string | undefined {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? error.code
      : undefined
  return typeof code === 'string' &&
    ['EACCES', 'ENOENT', 'EADDRINUSE', 'ENOSPC', 'EROFS'].includes(code)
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
    if (
      typeof fields.status === 'number' &&
      Number.isInteger(fields.status) &&
      fields.status >= 100 &&
      fields.status <= 599
    )
      safe.status = fields.status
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

export function observeRequest(
  request: IncomingMessage,
  response: ServerResponse,
  logger: ReturnType<typeof createServerLogger>,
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
}
