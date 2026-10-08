// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { describe, expect, it } from 'vitest'
import { createServerLogger, observeRequest } from './logging.ts'

describe('production server logging', () => {
  it('writes filtered JSON with only safe fields and release identity', () => {
    const lines: string[] = []
    const logger = createServerLogger({
      level: 'warn',
      version: 'abc123',
      write: (line) => lines.push(line),
    })
    logger.info('server_started')
    logger.warn('football_outcome', {
      reason: 'missing_key',
      status: 503,
      search: 'private',
      key: 'secret',
    } as never)
    expect(lines).toHaveLength(1)
    const entry = JSON.parse(lines[0]) as Record<string, unknown>
    expect(entry).toMatchObject({
      level: 'warn',
      service: 'backend',
      version: 'abc123',
      event: 'football_outcome',
      reason: 'missing_key',
      status: 503,
    })
    expect(entry.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(lines[0]).not.toMatch(/private|secret|search/)
  })

  it('correlates HTTP errors without logging the URL, query or client ID', async () => {
    const lines: string[] = []
    const logger = createServerLogger({ write: (line) => lines.push(line) })
    const server = createServer((request, response) => {
      observeRequest(request, response, logger)
      response.writeHead(503)
      response.end('unavailable')
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    try {
      const address = server.address() as { port: number }
      const response = await fetch(
        `http://127.0.0.1:${address.port}/api/football/teams?search=private`,
        { headers: { 'X-Request-ID': 'client-secret' } },
      )
      await response.text()
      const entry = JSON.parse(lines[0]) as Record<string, unknown>
      expect(entry).toMatchObject({
        event: 'http_request',
        level: 'warn',
        route: 'football_teams',
        status: 503,
      })
      expect(entry.requestId).toBe(response.headers.get('x-request-id'))
      expect(entry.durationMs).toBeGreaterThanOrEqual(0)
      expect(lines.join('')).not.toMatch(/private|client-secret|127\.0\.0\.1/)
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })
})
