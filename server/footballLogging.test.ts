// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createFootballService } from './footballSquads.ts'
import { createServerLogger } from './logging.ts'
import { createServer } from 'node:http'
import { once } from 'node:events'

describe('football diagnostics', () => {
  it('matches provider and request events to the HTTP response ID', async () => {
    const lines: string[] = []
    const logger = createServerLogger({ write: (line) => lines.push(line) })
    const service = createFootballService({ logger })
    const server = createServer((request, response) => {
      void service.handle(request, response)
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    try {
      const address = server.address() as { port: number }
      const response = await fetch(
        `http://127.0.0.1:${address.port}/api/football/teams?search=private-search`,
      )
      await response.text()
      expect(response.status).toBe(503)
      const entries = lines.map(
        (line) => JSON.parse(line) as Record<string, unknown>,
      )
      expect(entries).toHaveLength(2)
      expect(
        entries.every(
          (entry) => entry.requestId === response.headers.get('x-request-id'),
        ),
      ).toBe(true)
      expect(entries.map((entry) => entry.event)).toEqual([
        'football_outcome',
        'http_request',
      ])
      expect(lines.join('')).not.toContain('private-search')
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
      service.close()
    }
  })
  it.each([
    'missing_key',
    'provider_auth',
    'provider_quota',
    'provider_failure',
  ] as const)('logs %s without credentials or search terms', async (reason) => {
    const lines: string[] = []
    const logger = createServerLogger({ write: (line) => lines.push(line) })
    const fetcher = vi.fn().mockImplementation(() =>
      reason === 'provider_failure'
        ? Promise.reject(new Error('secret-key private-search'))
        : Promise.resolve(
            new Response('{}', {
              status: reason === 'provider_auth' ? 403 : 429,
            }),
          ),
    )
    const service = createFootballService({
      key: reason === 'missing_key' ? undefined : 'secret-key',
      fetcher,
      logger,
    })
    try {
      await service.get('/api/football/teams?search=private-search')
      expect(lines.map((line) => JSON.parse(line) as unknown)).toContainEqual(
        expect.objectContaining({
          event: 'football_outcome',
          reason,
          route: 'football_teams',
        }),
      )
      expect(lines.join('')).not.toMatch(/secret-key|private-search/)
    } finally {
      service.close()
    }
  })
})
