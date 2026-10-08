import { attachHangmanRelay } from './hangmanRelay.ts'
import { createServer } from 'node:http'
import { attachEnigmaRelay } from './enigmaRelay.ts'
import { attachDrawingRelay } from './drawingRelay.ts'
import { createFootballService } from './footballSquads.ts'
import { createServerLogger, observeRequest, safeErrorCode } from './logging.ts'

const logger = createServerLogger({
  level: process.env.LOG_LEVEL,
  version: process.env.APP_VERSION,
})
for (const [event, reason] of [
  ['uncaughtException', 'uncaught_exception'],
  ['unhandledRejection', 'unhandled_rejection'],
] as const) {
  process.once(event, (error: unknown) => {
    logger.error('server_failed', { reason, errorCode: safeErrorCode(error) })
    process.exit(1)
  })
}
function start() {
  const football = createFootballService({
    logger,
    key: process.env.API_FOOTBALL_KEY,
    databasePath: process.env.API_FOOTBALL_DATABASE ?? '.data/football.sqlite',
    squadTtlMs: process.env.API_FOOTBALL_SQUAD_TTL_HOURS
      ? Number(process.env.API_FOOTBALL_SQUAD_TTL_HOURS) * 3600000
      : undefined,
  })
  const server = createServer((request, response) => {
    const context = observeRequest(request, response, logger)
    void football
      .handle(request, response, context)
      .then((handled) => {
        if (handled) return
        response.writeHead(request.url === '/healthz' ? 200 : 404, {
          'Content-Type': 'text/plain',
        })
        response.end(request.url === '/healthz' ? 'ok' : 'not found')
      })
      .catch((error: unknown) => {
        logger.error('http_failed', {
          ...context,
          errorCode: safeErrorCode(error),
        })
        if (!response.headersSent) {
          response.writeHead(500)
          response.end('request failed')
        } else response.destroy()
      })
  })
  const relay = attachEnigmaRelay(server, {
    trustProxy: process.env.CHAT_TRUST_PROXY === '1',
    origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
      .split(',')
      .map((v) => v.trim()),
  })
  server.listen(Number(process.env.CHAT_PORT ?? 3001), '0.0.0.0', () =>
    logger.info('server_started'),
  )
  const drawing = attachDrawingRelay(server, {
    trustProxy: process.env.CHAT_TRUST_PROXY === '1',
    origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
      .split(',')
      .map((v) => v.trim()),
  })
  const hangman = attachHangmanRelay(server, {
    trustProxy: process.env.CHAT_TRUST_PROXY === '1',
    origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
      .split(',')
      .map((v) => v.trim()),
  })
  for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.once(signal, () => {
      logger.info('server_stopping')
      void Promise.all([relay.close(), drawing.close(), hangman.close()]).then(
        () =>
          server.close(() => {
            football.close()
            logger.info('server_stopped')
          }),
      )
    })
}
try {
  start()
} catch (error) {
  logger.error('server_failed', {
    reason: 'startup',
    errorCode: safeErrorCode(error),
  })
  process.exit(1)
}
