import { attachHangmanRelay } from './server/hangmanRelay.ts'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { attachEnigmaRelay } from './server/enigmaRelay.ts'
import { attachDrawingRelay } from './server/drawingRelay.ts'
import { createFootballService } from './server/footballSquads.ts'
import { createServerLogger, safeErrorCode } from './server/logging.ts'

function footballSquads(key: string | undefined, mode: string): Plugin {
  const logger = createServerLogger({
    level:
      process.env.LOG_LEVEL ?? loadEnv(mode, process.cwd(), 'LOG_').LOG_LEVEL,
  })
  const config = loadEnv(mode, process.cwd(), 'API_FOOTBALL_')
  const hours =
    process.env.API_FOOTBALL_SQUAD_TTL_HOURS ??
    config.API_FOOTBALL_SQUAD_TTL_HOURS
  function attach(
    server: import('vite').ViteDevServer | import('vite').PreviewServer,
  ) {
    const football = createFootballService({
      logger,
      key,
      databasePath:
        process.env.API_FOOTBALL_DATABASE ??
        config.API_FOOTBALL_DATABASE ??
        '.data/football.sqlite',
      squadTtlMs: hours ? Number(hours) * 3600000 : undefined,
    })
    server.httpServer?.once('close', () => football.close())
    server.middlewares.use((request, response, next) => {
      void football
        .handle(request, response)
        .then((handled) => {
          if (!handled) next()
        })
        .catch((error: unknown) => {
          logger.error('http_failed', {
            errorCode: safeErrorCode(error),
            requestId: String(response.getHeader('X-Request-ID') ?? ''),
          })
          response.writeHead(500)
          response.end('request failed')
        })
    })
  }
  return {
    name: 'football-squads',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

function enigmaRelay(): Plugin {
  function attach(
    server: import('vite').ViteDevServer | import('vite').PreviewServer,
  ) {
    if (!server.httpServer) return
    // Both dev and preview resolve their actual port before accepting connections.
    const httpServer = server.httpServer as import('node:http').Server
    const origins: string[] = []
    function updateOrigins() {
      const address = httpServer.address()
      if (address && typeof address !== 'string')
        origins.splice(
          0,
          origins.length,
          `http://localhost:${address.port}`,
          `http://127.0.0.1:${address.port}`,
        )
    }
    updateOrigins()
    httpServer.once('listening', updateOrigins)
    const relay = attachEnigmaRelay(httpServer, { origins })
    const drawing = attachDrawingRelay(httpServer, { origins })
    const hangman = attachHangmanRelay(httpServer, { origins })
    httpServer.once('close', () => {
      void relay.close()
      void drawing.close()
      void hangman.close()
    })
  }
  return {
    name: 'enigma-room-relay',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    enigmaRelay(),
    footballSquads(
      process.env.API_FOOTBALL_KEY ??
        loadEnv(mode, process.cwd(), 'API_FOOTBALL_').API_FOOTBALL_KEY,
      mode,
    ),
  ],
}))
