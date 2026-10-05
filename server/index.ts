import { createServer } from 'node:http'
import { attachEnigmaRelay } from './enigmaRelay.ts'

const server = createServer((request, response) => {
  response.writeHead(request.url === '/healthz' ? 200 : 404, {
    'Content-Type': 'text/plain',
  })
  response.end(request.url === '/healthz' ? 'ok' : 'not found')
})
const relay = attachEnigmaRelay(server, {
  trustProxy: process.env.CHAT_TRUST_PROXY === '1',
  origins: (process.env.CHAT_ORIGINS ?? 'https://karamel.games')
    .split(',')
    .map((v) => v.trim()),
})
server.listen(Number(process.env.CHAT_PORT ?? 3001), '0.0.0.0')
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.once(signal, () => {
    void relay.close().then(() => server.close())
  })
