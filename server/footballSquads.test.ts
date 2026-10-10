// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createFootballService } from './footballSquads.ts'

const squad = {
  errors: [],
  response: [
    {
      team: { id: 645, name: 'Galatasaray' },
      players: [
        {
          id: 1,
          name: 'Keeper',
          number: 1,
          position: 'Goalkeeper',
          photo: 'https://media.api-sports.io/football/players/1.png',
        },
        { id: 2, name: 'Defender', number: null, position: 'Defender' },
      ],
    },
  ],
}
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })

describe('server football squad service', () => {
  it('retains optional team appearance without requesting extra endpoints', async () => {
    const jersey = 'https://media.api-sports.io/football/jerseys/645.png'
    const fetcher = vi.fn().mockResolvedValue(
      reply({
        ...squad,
        response: [
          {
            ...squad.response[0],
            team: {
              ...squad.response[0].team,
              colors: { primary: '#ffcc00' },
              jersey,
            },
          },
        ],
      }),
    )
    const service = createFootballService({ key: 'key', fetcher })
    expect(
      (await service.get('/api/football/squad?team=645')).body.team,
    ).toMatchObject({ colors: { primary: '#ffcc00' }, jersey })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('uses accent-free provider searches while preserving Turkish result names', async () => {
    const upstream = vi.fn().mockImplementation(() =>
      Promise.resolve(
        reply({
          errors: [],
          response: [
            { team: { id: 549, name: 'Beşiktaş', country: 'Turkey' } },
          ],
        }),
      ),
    )
    const service = createFootballService({ key: 'key', fetcher: upstream })
    const result = await service.get('/api/football/teams?search=Be%C5%9Fi')
    expect(upstream.mock.calls[0][0]).toBe(
      'https://v3.football.api-sports.io/teams?search=besi',
    )
    expect(result.body.teams).toEqual([
      { id: 549, name: 'Beşiktaş', country: 'Turkey' },
    ])
    service.close()
  })
  it.each([401, 403])(
    'preserves HTTP %s failure categories during cooldown',
    async (status) => {
      const upstream = vi.fn().mockResolvedValue(reply({}, status))
      const service = createFootballService({ key: 'key', fetcher: upstream })
      const expected = 503
      expect(
        (await service.get('/api/football/teams?search=arsenal')).status,
      ).toBe(expected)
      expect(
        (await service.get('/api/football/teams?search=chelsea')).status,
      ).toBe(expected)
      expect(upstream).toHaveBeenCalledTimes(1)
      service.close()
    },
  )
  it.each(['network', 'invalid', 'http', 'provider'])(
    'does not globally block searches after a %s failure',
    async (failure) => {
      const upstream = vi.fn()
      if (failure === 'network')
        upstream.mockRejectedValueOnce(new Error('Network'))
      else
        upstream.mockResolvedValueOnce(
          failure === 'http'
            ? reply({}, 500)
            : failure === 'provider'
              ? reply({ errors: { search: 'Invalid search' }, response: [] })
              : reply({ errors: [], response: 'invalid' }),
        )
      upstream.mockImplementation(() =>
        Promise.resolve(reply({ errors: [], response: [] })),
      )
      const service = createFootballService({ key: 'key', fetcher: upstream })
      expect(
        (await service.get('/api/football/teams?search=arsenal')).status,
      ).toBe(502)
      expect(
        (await service.get('/api/football/teams?search=chelsea')).status,
      ).toBe(200)
      expect(upstream).toHaveBeenCalledTimes(2)
      service.close()
    },
  )
  it('normalizes search results and caches them for a day', async () => {
    let time = 0
    const upstream = vi.fn().mockImplementation(() =>
      Promise.resolve(
        reply({
          errors: [],
          response: [
            {
              team: {
                id: 645,
                name: 'Galatasaray',
                country: 'Turkey',
                logo: 'unused',
              },
            },
          ],
        }),
      ),
    )
    const service = createFootballService({
      key: 'key',
      fetcher: upstream,
      now: () => time,
    })
    expect(
      (await service.get('/api/football/teams?search=Gala&scope=provider'))
        .body,
    ).toMatchObject({
      teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }],
    })
    time += 3600001
    expect(
      (await service.get('/api/football/teams?search=Gala&scope=provider')).body
        .cached,
    ).toBe(true)
    expect(upstream).toHaveBeenCalledTimes(1)
    time += 86400000
    await service.get('/api/football/teams?search=Gala&scope=provider')
    expect(upstream).toHaveBeenCalledTimes(2)
  })
  it('handles provider errors in HTTP 200 responses and rejects oversized bodies', async () => {
    const upstream = vi
      .fn()
      .mockResolvedValue(
        reply({ errors: { requests: 'quota exceeded' }, response: [] }),
      )
    const service = createFootballService({ key: 'key', fetcher: upstream })
    expect((await service.get('/api/football/squad?team=645')).status).toBe(429)
    const large = createFootballService({
      key: 'key',
      fetcher: vi
        .fn()
        .mockResolvedValue(new Response('x'.repeat(256 * 1024 + 1))),
    })
    expect((await large.get('/api/football/squad?team=645')).status).toBe(502)
  })
  it('serves JSON over HTTP and refuses mutation methods', async () => {
    const service = createFootballService({
      key: 'key',
      fetcher: vi.fn().mockResolvedValue(reply(squad)),
    })
    const server = createServer((request, response) => {
      void service.handle(request, response)
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('No address')
    try {
      const base = `http://127.0.0.1:${address.port}/api/football/squad?team=645`
      const response = await fetch(base)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.json()).toMatchObject({
        team: { name: 'Galatasaray' },
      })
      expect((await fetch(base, { method: 'POST' })).status).toBe(405)
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })
  it('normalizes squads, keeps the key server-side and deduplicates cached requests', async () => {
    const upstream = vi.fn().mockResolvedValue(reply(squad))
    const service = createFootballService({
      key: 'test-secret',
      fetcher: upstream,
      now: () => 0,
    })
    const [one, two] = await Promise.all([
      service.get('/api/football/squad?team=645'),
      service.get('/api/football/squad?team=645'),
    ])
    expect(one.status).toBe(200)
    expect(one.body).toMatchObject({
      provider: 'API-Football',
      fetchedAt: '1970-01-01T00:00:00.000Z',
      team: { id: 645 },
      players: [
        {
          id: 1,
          name: 'Keeper',
          photo: 'https://media.api-sports.io/football/players/1.png',
        },
        { id: 2, number: null },
      ],
    })
    expect(JSON.stringify(one.body)).not.toMatch(/test-secret/)
    expect(two.body).toEqual(one.body)
    expect(upstream).toHaveBeenCalledTimes(1)
    expect(upstream.mock.calls[0][0]).toBe(
      'https://v3.football.api-sports.io/players/squads?team=645',
    )
    expect(upstream.mock.calls[0][1]).toMatchObject({
      headers: { 'x-apisports-key': 'test-secret' },
      redirect: 'error',
    })
  })
  it('rejects invalid inputs and missing configuration without a provider call', async () => {
    const upstream = vi.fn()
    const service = createFootballService({ key: '', fetcher: upstream })
    expect((await service.get('/api/football/teams?search=ab')).status).toBe(
      400,
    )
    expect(
      (await service.get('/api/football/squad?team=1&url=https://evil.test'))
        .status,
    ).toBe(400)
    expect((await service.get('/api/football/squad?team=645')).status).toBe(503)
    expect(upstream).not.toHaveBeenCalled()
  })
  it('never exposes upstream errors and blocks retries after provider rate limits', async () => {
    const upstream = vi
      .fn()
      .mockResolvedValue(
        reply({ errors: { requests: 'test-secret quota exceeded' } }, 429),
      )
    const service = createFootballService({
      key: 'test-secret',
      fetcher: upstream,
    })
    const result = await service.get('/api/football/squad?team=645')
    expect(result.status).toBe(429)
    expect(JSON.stringify(result.body)).not.toContain('test-secret')
    expect((await service.get('/api/football/squad?team=646')).status).toBe(429)
    expect(upstream).toHaveBeenCalledTimes(1)
  })
  it('fails closed for a mismatched team, malformed data and timeouts', async () => {
    for (const fetcher of [
      vi.fn().mockResolvedValue(reply(squad)),
      vi.fn().mockResolvedValue(reply({ errors: [], response: 'bad' })),
      vi.fn().mockRejectedValue(new Error('test-secret')),
    ]) {
      const result = await createFootballService({
        key: 'test-secret',
        fetcher,
      }).get('/api/football/squad?team=99')
      expect(result.status).toBe(502)
      expect(JSON.stringify(result.body)).not.toContain('test-secret')
    }
  })
  it('bounds the shared daily budget and expires cached data', async () => {
    let time = 0
    const upstream = vi
      .fn()
      .mockImplementation(() => Promise.resolve(reply(squad)))
    const service = createFootballService({
      key: 'key',
      fetcher: upstream,
      now: () => time,
      dailyBudget: 1,
      squadTtlMs: 3600000,
    })
    await service.get('/api/football/squad?team=645')
    expect((await service.get('/api/football/squad?team=645')).status).toBe(200)
    time += 3600001
    expect((await service.get('/api/football/squad?team=645')).body.stale).toBe(
      true,
    )
    time += 86400000
    expect((await service.get('/api/football/squad?team=645')).status).toBe(200)
    expect(upstream).toHaveBeenCalledTimes(2)
  })
})
