// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createFootballService } from './footballSquads.ts'
import { createFootballStore } from './footballStore.ts'
const directories: string[] = []
it('retains team details when a squad refresh has fewer fields', () => {
  const store = createFootballStore()
  try {
    const team = {
      id: 645,
      name: 'Galatasaray',
      country: 'Turkey',
      logo: 'https://media.api-sports.io/football/teams/645.png',
      stadium: 'Home Stadium',
    }
    store.save('search', { teams: [team] }, 0, 1000)
    store.save('squad', { team: { id: team.id, name: team.name } }, 1, 1000)
    expect(store.search('Gala').teams).toEqual([team])
  } finally {
    store.close()
  }
})
afterEach(() => {
  for (const dir of directories.splice(0))
    rmSync(dir, { recursive: true, force: true })
})
const database = () => {
  const dir = mkdtempSync(join(tmpdir(), 'football-cache-'))
  directories.push(dir)
  return join(dir, 'cache.sqlite')
}
const payload = {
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
      ],
    },
  ],
}
const reply = (body: unknown = payload) => new Response(JSON.stringify(body))
const week = 7 * 86400000

describe('persistent football cache', () => {
  it('migrates old quota records and preserves failure categories across restart', async () => {
    const databasePath = database()
    const db = new DatabaseSync(databasePath)
    db.exec(`CREATE TABLE quota (id INTEGER PRIMARY KEY, day INTEGER, used INTEGER, minute INTEGER, minute_used INTEGER, blocked_until INTEGER);
      INSERT INTO quota VALUES (1, 0, 5, 0, 1, 0)`)
    db.close()
    let time = 1000
    const fetcher = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(new Response('{}', { status: 401 })),
      )
    const first = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => time,
    })
    expect((await first.get('/api/football/teams?search=arsenal')).status).toBe(
      503,
    )
    first.close()
    const second = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => time,
    })
    expect(
      (await second.get('/api/football/teams?search=chelsea')).status,
    ).toBe(503)
    expect(fetcher).toHaveBeenCalledTimes(1)
    time += 300001
    fetcher.mockResolvedValue(reply({ errors: [], response: [] }))
    expect(
      (await second.get('/api/football/teams?search=chelsea')).status,
    ).toBe(200)
    second.close()
    const saved = new DatabaseSync(databasePath, { readOnly: true })
    expect(saved.prepare('SELECT used FROM quota WHERE id=1').get()?.used).toBe(
      7,
    )
    saved.close()
  })
  it('serves saved squads after restart without credentials and preserves retrieval time', async () => {
    const databasePath = database()
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
    const first = createFootballService({
      key: 'secret',
      databasePath,
      fetcher,
      now: () => 0,
    })
    await first.get('/api/football/squad?team=645')
    first.close?.()
    const second = createFootballService({
      databasePath,
      fetcher,
      now: () => 86400000,
    })
    try {
      expect(
        (await second.get('/api/football/squad?team=645')).body,
      ).toMatchObject({
        cached: true,
        stale: false,
        fetchedAt: '1970-01-01T00:00:00.000Z',
        players: [
          { photo: 'https://media.api-sports.io/football/players/1.png' },
        ],
      })
      expect(fetcher).toHaveBeenCalledTimes(1)
    } finally {
      second.close?.()
    }
  })
  it('keeps squads seven days, falls back on failure and suppresses repeated refreshes', async () => {
    let time = 0
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
    const service = createFootballService({
      key: 'key',
      fetcher,
      now: () => time,
    })
    try {
      await service.get('/api/football/squad?team=645')
      time = week - 1
      await service.get('/api/football/squad?team=645')
      expect(fetcher).toHaveBeenCalledTimes(1)
      time = week
      fetcher.mockRejectedValue(new Error('secret'))
      expect(
        (await service.get('/api/football/squad?team=645')).body,
      ).toMatchObject({
        cached: true,
        stale: true,
        fetchedAt: '1970-01-01T00:00:00.000Z',
      })
      await service.get('/api/football/squad?team=645')
      expect(fetcher).toHaveBeenCalledTimes(2)
      time += 300001
      fetcher.mockImplementation(() => Promise.resolve(reply()))
      expect(
        (await service.get('/api/football/squad?team=645')).body.stale,
      ).toBe(false)
    } finally {
      service.close?.()
    }
  })
  it('retains a usable squad when refresh returns no players', async () => {
    let time = 0
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
    const service = createFootballService({
      key: 'key',
      fetcher,
      now: () => time,
    })
    try {
      await service.get('/api/football/squad?team=645')
      time = week
      fetcher.mockImplementation(() =>
        Promise.resolve(reply({ errors: [], response: [] })),
      )
      expect(
        (await service.get('/api/football/squad?team=645')).body,
      ).toMatchObject({ stale: true, players: [{ id: 1 }] })
    } finally {
      service.close?.()
    }
  })
  it('persists quota across restart and serves stale squads when quota is exhausted', async () => {
    const databasePath = database()
    let time = 0
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
    const first = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => time,
      dailyBudget: 1,
      squadTtlMs: 1,
    })
    await first.get('/api/football/squad?team=645')
    first.close?.()
    time = 2
    const second = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => time,
      dailyBudget: 1,
      squadTtlMs: 1,
    })
    try {
      expect(
        (await second.get('/api/football/squad?team=645')).body.stale,
      ).toBe(true)
      expect((await second.get('/api/football/squad?team=646')).status).toBe(
        429,
      )
      expect(fetcher).toHaveBeenCalledTimes(1)
      time = 86400000
      expect(
        (await second.get('/api/football/squad?team=645')).body.stale,
      ).toBe(false)
    } finally {
      second.close?.()
    }
  })
  it('searches stored teams first but permits an explicit wider search', async () => {
    const databasePath = database()
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
    const first = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => 0,
    })
    await first.get('/api/football/squad?team=645')
    first.close?.()
    fetcher.mockImplementation(() =>
      Promise.resolve(
        reply({
          errors: [],
          response: [
            {
              team: {
                id: 646,
                name: 'Galactic',
                country: 'Turkey',
                logo: 'https://media.api-sports.io/football/teams/646.png',
              },
              venue: { name: 'Example Stadium' },
            },
          ],
        }),
      ),
    )
    const second = createFootballService({
      key: 'key',
      databasePath,
      fetcher,
      now: () => 0,
    })
    try {
      expect(
        (await second.get('/api/football/teams?search=gala')).body,
      ).toMatchObject({ local: true, teams: [{ id: 645 }] })
      expect(fetcher).toHaveBeenCalledTimes(1)
      expect(
        (await second.get('/api/football/teams?search=gala&scope=provider'))
          .body,
      ).toMatchObject({
        teams: [
          {
            id: 646,
            logo: 'https://media.api-sports.io/football/teams/646.png',
            stadium: 'Example Stadium',
          },
        ],
      })
      expect(fetcher).toHaveBeenCalledTimes(2)
    } finally {
      second.close?.()
    }
  })
})

it('applies a shorter transfer-window TTL to existing saved squads and deduplicates refreshes', async () => {
  const databasePath = database()
  let time = 0
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
  const first = createFootballService({
    key: 'key',
    databasePath,
    fetcher,
    now: () => time,
  })
  await first.get('/api/football/squad?team=645')
  first.close()
  time = 86400000
  const second = createFootballService({
    key: 'key',
    databasePath,
    fetcher,
    now: () => time,
    squadTtlMs: 86400000,
  })
  try {
    const results = await Promise.all([
      second.get('/api/football/squad?team=645'),
      second.get('/api/football/squad?team=645'),
    ])
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(results[0].body).toEqual(results[1].body)
    expect(results[0].body).toMatchObject({
      stale: false,
      fetchedAt: '1970-01-02T00:00:00.000Z',
    })
  } finally {
    second.close()
  }
})
it('retries empty squads after an hour instead of keeping them a week', async () => {
  let time = 0
  const fetcher = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(reply({ errors: [], response: [] })),
    )
  const service = createFootballService({
    key: 'key',
    fetcher,
    now: () => time,
  })
  try {
    await service.get('/api/football/squad?team=645')
    time = 3599999
    await service.get('/api/football/squad?team=645')
    expect(fetcher).toHaveBeenCalledTimes(1)
    time = 3600000
    fetcher.mockImplementation(() => Promise.resolve(reply()))
    expect(
      (await service.get('/api/football/squad?team=645')).body.players,
    ).toHaveLength(1)
  } finally {
    service.close()
  }
})
it('shares atomic quota reservations across separate services and persists provider backoff', async () => {
  const databasePath = database()
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(reply()))
  const one = createFootballService({
    key: 'key',
    databasePath,
    fetcher,
    now: () => 0,
    dailyBudget: 1,
  })
  const two = createFootballService({
    key: 'key',
    databasePath,
    fetcher,
    now: () => 0,
    dailyBudget: 1,
  })
  try {
    const results = await Promise.all([
      one.get('/api/football/squad?team=645'),
      two.get('/api/football/squad?team=646'),
    ])
    expect(results.map((result) => result.status)).toEqual([200, 429])
    expect(fetcher).toHaveBeenCalledTimes(1)
  } finally {
    one.close()
    two.close()
  }
  const blockedPath = database()
  fetcher.mockImplementation(() =>
    Promise.resolve(new Response('', { status: 429 })),
  )
  const three = createFootballService({
    key: 'key',
    databasePath: blockedPath,
    fetcher,
    now: () => 0,
  })
  await three.get('/api/football/squad?team=645')
  three.close()
  const four = createFootballService({
    key: 'key',
    databasePath: blockedPath,
    fetcher,
    now: () => 1,
  })
  try {
    expect((await four.get('/api/football/squad?team=646')).status).toBe(429)
    expect(fetcher).toHaveBeenCalledTimes(2)
  } finally {
    four.close()
  }
})

it('repairs saved malformed names without refreshing the provider', async () => {
  const { createFootballStore } = await import('./footballStore.ts')
  const path = database(),
    store = createFootballStore(path)
  store.save(
    'https://v3.football.api-sports.io/players/squads?team=645',
    {
      provider: 'API-Football',
      fetchedAt: new Date(0).toISOString(),
      team: { id: 645, name: 'Fenerbahçe' },
      players: [
        {
          id: 1,
          name: 'O. Mimovi\u00c4\u0087',
          position: 'Defender',
          number: 2,
        },
      ],
    },
    0,
    999999,
  )
  store.close()
  const fetcher = vi.fn<typeof fetch>()
  const service = createFootballService({
    databasePath: path,
    now: () => 1,
    fetcher,
  })
  try {
    expect(
      (await service.get('/api/football/squad?team=645')).body.players,
    ).toEqual([{ id: 1, name: 'O. Mimović', position: 'Defender', number: 2 }])
    expect(fetcher).not.toHaveBeenCalled()
  } finally {
    service.close()
  }
})
