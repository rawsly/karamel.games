import { expect, it } from 'vitest'
import { parseClubs, parseSquad } from './squads'

const body = {
  provider: 'API-Football',
  fetchedAt: '2026-10-06T10:00:00Z',
  cached: true,
  team: { id: 645, name: 'Team' },
  players: [{ id: 1, name: 'Keeper', number: null, position: 'Goalkeeper' }],
}
it('retains safe provider photos and ignores arbitrary image URLs', () => {
  const photo = 'https://media.api-sports.io/football/players/1.png'
  for (const [input, expected] of [
    [photo, photo],
    ['https://evil.example/1.png', undefined],
    ['javascript:alert(1)', undefined],
  ]) {
    const result = parseSquad({
      ...body,
      players: [{ ...body.players[0], photo: input }],
    })
    expect(result.players[0]).toHaveProperty('photo', expected)
  }
})
it('accepts missing jersey numbers and strips unrelated response data', () => {
  expect(parseSquad({ ...body, token: 'never keep' })).toEqual(body)
  expect(
    parseClubs({
      teams: [{ id: 645, name: 'Team', country: 'Turkey', photo: 'unused' }],
    }),
  ).toEqual([{ id: 645, name: 'Team', country: 'Turkey' }])
})
it('rejects malformed squads, timestamps, duplicate players, and invalid team results', () => {
  for (const value of [
    { ...body, fetchedAt: 'not a date' },
    { ...body, players: [...body.players, ...body.players] },
    { ...body, team: null },
    { ...body, players: [{ ...body.players[0], name: '' }] },
  ])
    expect(() => parseSquad(value)).toThrow()
  expect(() =>
    parseClubs({ teams: [{ id: -1, name: 'Bad', country: 'Turkey' }] }),
  ).toThrow()
})
