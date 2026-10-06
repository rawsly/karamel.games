import { describe, expect, it } from 'vitest'
import { createTeam, FORMATIONS, movePlayer } from './tactics'
import { assignSquadPlayer, prefillSquad, slotRole } from './roster'
import type { SquadPlayer } from './squads'
const member = (
  id: number,
  position: string,
  number: number | null = id,
): SquadPlayer => ({ id, name: `Player ${id}`, number, position })
const roster = [
  member(1, 'Goalkeeper'),
  ...[2, 3, 4, 5, 6].map((id) => member(id, 'Defender')),
  member(15, 'Midfielder'),
  ...[7, 8, 9, 10, 11].map((id) => member(id, 'Midfielder')),
  ...[12, 13, 14].map((id) => member(id, 'Attacker')),
]
describe('formation roster suggestions', () => {
  it('carries portraits through assignment and prefill', () => {
    const keeper = {
      ...member(1, 'Goalkeeper'),
      photo: 'https://media.api-sports.io/football/players/1.png',
    }
    const players = createTeam('home', '4-3-3')
    expect(assignSquadPlayer(players, 'home-1', 1, [keeper])[0].photo).toBe(
      keeper.photo,
    )
    expect(prefillSquad(players, 'home', '4-3-3', [keeper])[0].photo).toBe(
      keeper.photo,
    )
  })
  it.each(FORMATIONS)(
    'fills %s with matching positions and unique players without changing coordinates',
    (formation) => {
      const players = movePlayer(createTeam('home', formation), 'home-2', {
        x: 65,
        y: 40,
      })
      const filled = prefillSquad(players, 'home', formation, roster)
      expect(filled.every((player) => player.squadId !== undefined)).toBe(true)
      expect(new Set(filled.map((player) => player.squadId)).size).toBe(11)
      filled.forEach((player, index) => {
        expect(
          roster.find((member) => member.id === player.squadId)?.position,
        ).toBe(slotRole(player.number, formation))
        expect(player.x).toBe(players[index].x)
        expect(player.y).toBe(players[index].y)
      })
    },
  )
  it('leaves missing roles blank, preserves manual names and valid assignments and ignores the other team', () => {
    const players = [
      ...createTeam('home', '4-3-3'),
      ...createTeam('away', '4-4-2'),
    ]
    players[1] = { ...players[1], name: 'Manual defender' }
    players[8] = { ...players[8], name: 'Already assigned', squadId: 13 }
    const filled = prefillSquad(players, 'home', '4-3-3', [
      member(13, 'Attacker'),
      member(1, 'Unknown'),
    ])
    expect(filled[0].name).toBe('')
    expect(filled[1]).toEqual(players[1])
    expect(filled[8]).toEqual(players[8])
    expect(filled.slice(11)).toEqual(players.slice(11))
    expect(filled.filter((player) => player.squadId === 13)).toHaveLength(1)
  })
  it('replaces obsolete roster assignments on team change while preserving manual edits and empty-squad boards', () => {
    const players = prefillSquad(
      createTeam('home', '4-3-3'),
      'home',
      '4-3-3',
      roster,
    )
    players[1] = { ...players[1], name: 'Keep me', squadId: undefined }
    const changed = prefillSquad(players, 'home', '4-3-3', [
      member(99, 'Goalkeeper'),
    ])
    expect(changed[0].squadId).toBe(99)
    expect(changed[1].name).toBe('Keep me')
    expect(changed[2].name).toBe('')
    expect(prefillSquad(players, 'home', '4-3-3', [])).toEqual(players)
  })
  it('orders suggestions by jersey/id, recognizes forwards and refuses duplicates or members absent from the squad', () => {
    const players = createTeam('home', '4-3-3')
    const squad = [
      member(50, 'Goalkeeper', null),
      member(3, 'Goalkeeper', 1),
      member(2, 'Goalkeeper', 1),
      member(4, 'Forward'),
    ]
    const filled = prefillSquad(players, 'home', '4-3-3', squad)
    expect(filled[0].squadId).toBe(2)
    expect(filled[8].squadId).toBe(4)
    expect(assignSquadPlayer(filled, 'home-2', 2, squad)).toEqual(filled)
    expect(assignSquadPlayer(filled, 'home-2', 999, squad)).toEqual(filled)
    const assigned = assignSquadPlayer(filled, 'home-2', 3, squad)
    expect(assigned[1]).toMatchObject({
      name: 'Player 3',
      squadId: 3,
      x: players[1].x,
      y: players[1].y,
    })
  })
})
