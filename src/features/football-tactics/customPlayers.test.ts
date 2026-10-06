import { expect, it } from 'vitest'
import { assignCustomPlayer, prefillSquad } from './roster'
import { createTeam } from './tactics'
it('preserves custom players and coordinates through team changes, prevents duplicate identities', () => {
  const original = createTeam('home', '4-3-3')
  const custom = { id: 77, name: 'Alex Example', number: null, position: '' }
  const assigned = assignCustomPlayer(original, 'home-2', custom)
  expect(assigned[1]).toMatchObject({
    ...original[1],
    name: custom.name,
    squadId: 77,
    custom: true,
  })
  expect(assignCustomPlayer(assigned, 'home-3', custom)).toEqual(assigned)
  const filled = prefillSquad(assigned, 'home', '4-3-3', [
    { id: 77, name: custom.name, number: 2, position: 'Defender' },
    { id: 88, name: 'Other Defender', number: 3, position: 'Defender' },
  ])
  expect(filled[1]).toEqual(assigned[1])
  expect(filled.filter((p) => p.squadId === 77)).toHaveLength(1)
  expect(
    prefillSquad(filled, 'home', '4-4-2', [
      { id: 99, name: 'New Defender', number: 2, position: 'Defender' },
    ])[1],
  ).toEqual(assigned[1])
})
