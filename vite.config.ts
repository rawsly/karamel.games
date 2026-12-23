import { attachHangmanRelay } from './server/hangmanRelay.ts'
import { attachTombalaRelay } from './server/tombalaRelay.ts'
import { attachWhoRelay } from './server/whoRelay.ts'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { attachEnigmaRelay } from './server/enigmaRelay.ts'
import { attachDrawingRelay } from './server/drawingRelay.ts'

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
    const tombala = attachTombalaRelay(httpServer, { origins })
    const who = attachWhoRelay(httpServer, { origins })
    httpServer.once('close', () => {
      void relay.close()
      void drawing.close()
      void hangman.close()
      void tombala.close()
      void who.close()
    })
  }
  return {
    name: 'enigma-room-relay',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}
export default defineConfig({
  plugins: [react(), tailwindcss(), enigmaRelay()],
})
