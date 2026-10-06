import { createServer } from 'node:http'
import { attachEnigmaRelay } from './enigmaRelay.ts'
import { attachDrawingRelay } from './drawingRelay.ts'
import { createFootballService } from './footballSquads.ts'

const football = createFootballService({
  key: process.env.API_FOOTBALL_KEY,
  databasePath: process.env.API_FOOTBALL_DATABASE ?? '.data/football.sqlite',
  squadTtlMs: process.env.API_FOOTBALL_SQUAD_TTL_HOURS
    ? Number(process.env.API_FOOTBALL_SQUAD_TTL_HOURS) * 3600000
    : undefined,
})
const server = createServer((request, response) => {
  void football
    .handle(request, response)
    .then((handled) => {
      if (handled) return
      response.writeHead(request.url === '/healthz' ? 200 : 404, {
        'Content-Type': 'text/plain',
      })
      response.end(request.url === '/healthz' ? 'ok' : 'not found')
    })
    .catch(() => {
      response.writeHead(500)
      response.end('request failed')
    })
})
const relay = attachEnigmaRelay(server, {
  trustProxy: process.env.CHAT_TRUST_PROXY === '1',
  origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
    .split(',')
    .map((v) => v.trim()),
})
server.listen(Number(process.env.CHAT_PORT ?? 3001), '0.0.0.0')
const drawing = attachDrawingRelay(server, {
  trustProxy: process.env.CHAT_TRUST_PROXY === '1',
  origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
    .split(',')
    .map((v) => v.trim()),
})
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.once(signal, () => {
    void Promise.all([relay.close(), drawing.close()]).then(() =>
      server.close(() => football.close()),
    )
  })
