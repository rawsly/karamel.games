import { assignSquadPlayer } from './roster'
import type { Player, Team } from './tactics'
import type { SquadPlayer } from './squads'
export type RailSelection = { team: Team; id: number }
export function assignRailPlayer(
  players: readonly Player[],
  target: string,
  team: Team,
  id: number,
  members: readonly SquadPlayer[],
): Player[] {
  if (!players.some((player) => player.id === target && player.team === team))
    return [...players]
  return assignSquadPlayer(players, target, id, members)
}
export function returnRailPlayer(
  players: readonly Player[],
  target: string,
  team: Team,
  members: readonly SquadPlayer[],
): Player[] {
  const player = players.find(
    (player) => player.id === target && player.team === team,
  )
  if (!player || !members.some((member) => member.id === player.squadId))
    return [...players]
  return players.map((slot) =>
    slot.id === target
      ? {
          ...slot,
          name: '',
          squadId: undefined,
          custom: undefined,
          photo: undefined,
        }
      : slot,
  )
}
