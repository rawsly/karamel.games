import { attachHangmanRelay } from './hangmanRelay.ts'
import { attachTombalaRelay } from './tombalaRelay.ts'
import { attachWhoRelay } from './whoRelay.ts'
import { createServer } from 'node:http'
import { attachEnigmaRelay } from './enigmaRelay.ts'
import { attachDrawingRelay } from './drawingRelay.ts'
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
  const server = createServer((request, response) => {
    observeRequest(request, response, logger)
    const healthy = request.url === '/healthz'
    response.writeHead(healthy ? 200 : 404, { 'Content-Type': 'text/plain' })
    response.end(healthy ? 'ok' : 'not found')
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
  const tombala = attachTombalaRelay(server, {
    trustProxy: process.env.CHAT_TRUST_PROXY === '1',
    origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
      .split(',')
      .map((v) => v.trim()),
  })
  const who = attachWhoRelay(server, {
    trustProxy: process.env.CHAT_TRUST_PROXY === '1',
    origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
      .split(',')
      .map((v) => v.trim()),
  })
  for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.once(signal, () => {
      logger.info('server_stopping')
      void Promise.all([
        relay.close(),
        drawing.close(),
        hangman.close(),
        tombala.close(),
        who.close(),
      ]).then(() =>
        server.close(() => {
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
