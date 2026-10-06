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
