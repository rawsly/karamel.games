import { describe, expect, it } from 'vitest'
import { FORMATIONS, createTeam, applyFormation, movePlayer } from './tactics'

describe('football tactics model', () => {
  it.each(FORMATIONS)(
    '%s places eleven distinct players within the pitch',
    (formation) => {
      const players = createTeam('home', formation)
      expect(players).toHaveLength(11)
      expect(new Set(players.map((player) => player.id)).size).toBe(11)
      expect(
        new Set(players.map((player) => `${player.x}:${player.y}`)).size,
      ).toBe(11)
      expect(
        players.every(
          (player) =>
            player.x >= 4 && player.x <= 96 && player.y >= 4 && player.y <= 96,
        ),
      ).toBe(true)
    },
  )
  it('mirrors the opposing team without sharing player identities', () => {
    const home = createTeam('home', '4-3-3')
    const away = createTeam('away', '4-3-3')
    home.forEach((player, index) => {
      expect(away[index].y).toBe(100 - player.y)
      expect(away[index].id).not.toBe(player.id)
    })
  })
  it('bounds movement and leaves other players untouched', () => {
    const players = createTeam('home', '4-4-2')
    const moved = movePlayer(players, players[2].id, { x: -200, y: 400 })
    expect(moved[2]).toMatchObject({ x: 4, y: 96 })
    expect(moved[0]).toBe(players[0])
    expect(players[2].x).not.toBe(4)
    expect(movePlayer(players, players[2].id, { x: NaN, y: Infinity })).toEqual(
      players,
    )
  })
  it('changing a formation preserves names and the other team', () => {
    const players = [
      ...createTeam('home', '4-3-3'),
      ...createTeam('away', '4-4-2'),
    ]
    players[1] = { ...players[1], name: 'My defender' }
    const changed = applyFormation(players, 'home', '3-5-2')
    expect(changed[1].name).toBe('My defender')
    expect(changed[1].id).toBe(players[1].id)
    expect(changed.slice(11)).toEqual(players.slice(11))
    expect(changed[1].x).not.toBe(players[1].x)
  })
})
