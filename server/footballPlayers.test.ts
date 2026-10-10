import { describe, expect, it, vi } from 'vitest'
import { createFootballService } from './footballSquads.ts'
// @vitest-environment node
const reply = () =>
  new Response(
    JSON.stringify({
      errors: [],
      paging: { current: 1, total: 2 },
      response: [
        {
          player: {
            id: 77,
            name: 'Alex Example',
            nationality: 'Turkey',
            photo: 'https://media.api-sports.io/football/players/77.png',
          },
        },
      ],
    }),
  )
describe('player profile search', () => {
  it('searches full names using a shared surname page and filters the given name', async () => {
    const upstream = vi.fn().mockImplementation(
      () =>
        new Response(
          JSON.stringify({
            errors: [],
            paging: { current: 1, total: 1 },
            response: [
              {
                player: {
                  id: 77,
                  name: 'A. Example',
                  firstname: 'Alex',
                  lastname: 'Example',
                },
              },
              {
                player: {
                  id: 78,
                  name: 'B. Example',
                  firstname: 'Ben',
                  lastname: 'Example',
                },
              },
            ],
          }),
        ),
    )
    const service = createFootballService({ key: 'key', fetcher: upstream })
    try {
      const result = await service.get(
        '/api/football/players?search=Alex%20Example',
      )
      expect(result.body.players).toEqual([
        { id: 77, name: 'Alex Example', number: null, position: '' },
      ])
      expect(upstream.mock.calls[0][0]).toContain('search=example&page=1')
      expect(
        (await service.get('/api/football/players?search=Ben%20Example')).body
          .players,
      ).toEqual([{ id: 78, name: 'Ben Example', number: null, position: '' }])
      expect(upstream).toHaveBeenCalledTimes(1)
    } finally {
      service.close()
    }
  })
  it('normalizes profiles and caches each page using the shared budget', async () => {
    const upstream = vi.fn().mockImplementation(reply)
    const service = createFootballService({
      key: 'secret',
      fetcher: upstream,
      dailyBudget: 1,
    })
    try {
      const result = await service.get('/api/football/players?search=Example')
      expect(result.status).toBe(200)
      expect(result.body).toMatchObject({
        players: [
          {
            id: 77,
            name: 'Alex Example',
            number: null,
            position: '',
            photo: 'https://media.api-sports.io/football/players/77.png',
          },
        ],
        page: 1,
        hasMore: true,
      })
      expect(JSON.stringify(result.body)).not.toContain('private-extra')
      expect(upstream.mock.calls[0][0]).toBe(
        'https://v3.football.api-sports.io/players/profiles?search=example&page=1',
      )
      expect(
        (await service.get('/api/football/players?search=EXAMPLE&page=1')).body
          .cached,
      ).toBe(true)
      expect(
        (await service.get('/api/football/players?search=Example&page=2'))
          .status,
      ).toBe(429)
      expect((await service.get('/api/football/squad?team=645')).status).toBe(
        429,
      )
      expect(upstream).toHaveBeenCalledTimes(1)
    } finally {
      service.close()
    }
  })
  it('rejects invalid searches before using quota', async () => {
    const upstream = vi.fn().mockImplementation(reply)
    const service = createFootballService({ key: 'key', fetcher: upstream })
    try {
      for (const query of [
        'search=abc',
        'search=Example&page=0',
        'search=Example&page=1&page=2',
        'search=Example&team=1',
        'search=Example&scope=provider',
      ])
        expect(
          (await service.get('/api/football/players?' + query)).status,
        ).toBe(400)
      expect(upstream).not.toHaveBeenCalled()
    } finally {
      service.close()
    }
  })
  it('rejects mismatched paging and duplicate profile IDs', async () => {
    for (const body of [
      { errors: [], paging: { current: 2, total: 2 }, response: [] },
      {
        errors: [],
        paging: { current: 1, total: 1 },
        response: [
          { player: { id: 1, name: 'One' } },
          { player: { id: 1, name: 'Two' } },
        ],
      },
    ]) {
      const service = createFootballService({
        key: 'key',
        fetcher: vi.fn().mockResolvedValue(new Response(JSON.stringify(body))),
      })
      try {
        expect(
          (await service.get('/api/football/players?search=Example')).status,
        ).toBe(502)
      } finally {
        service.close()
      }
    }
  })
})
