import type { Formation, Player, Team } from './tactics'
import type { SquadPlayer } from './squads'
export type SquadRole = 'Goalkeeper' | 'Defender' | 'Midfielder' | 'Attacker'
export function squadRole(position: string): SquadRole | null {
  switch (position.trim().toLowerCase()) {
    case 'goalkeeper':
      return 'Goalkeeper'
    case 'defender':
      return 'Defender'
    case 'midfielder':
      return 'Midfielder'
    case 'attacker':
    case 'forward':
    case 'striker':
      return 'Attacker'
    default:
      return null
  }
}
export function slotRole(number: number, formation: Formation): SquadRole {
  if (number === 1) return 'Goalkeeper'
  const rows = formation.split('-').map(Number)
  if (number <= 1 + rows[0]) return 'Defender'
  if (number > 11 - rows[rows.length - 1]) return 'Attacker'
  return 'Midfielder'
}
export function sortedSquad(members: readonly SquadPlayer[]): SquadPlayer[] {
  return [...members].sort(
    (a, b) => (a.number ?? 100) - (b.number ?? 100) || a.id - b.id,
  )
}
export function assignSquadPlayer(
  players: readonly Player[],
  targetId: string,
  memberId: number | undefined,
  members: readonly SquadPlayer[],
): Player[] {
  const target = players.find((player) => player.id === targetId)
  if (!target) return [...players]
  const member = members.find((candidate) => candidate.id === memberId)
  if (
    memberId !== undefined &&
    (!member ||
      players.some(
        (player) =>
          player.team === target.team &&
          player.id !== targetId &&
          player.squadId === memberId,
      ))
  )
    return [...players]
  return players.map((player) =>
    player.id === targetId
      ? {
          ...player,
          name: member ? member.name.slice(0, 30) : player.name,
          squadId: member?.id,
          photo: member?.photo,
          custom: undefined,
        }
      : player,
  )
}
export function prefillSquad(
  players: readonly Player[],
  team: Team,
  formation: Formation,
  members: readonly SquadPlayer[],
): Player[] {
  if (!members.length) return [...players]
  const known = new Set(members.map((member) => member.id))
  const used = new Set<number>()
  const prepared = players.map((player) => {
    if (player.team !== team || player.squadId === undefined) return player
    if (
      (player.custom || known.has(player.squadId)) &&
      !used.has(player.squadId)
    ) {
      used.add(player.squadId)
      return player
    }
    return { ...player, name: '', squadId: undefined, photo: undefined }
  })
  const candidates = sortedSquad(members)
  const assignments = new Map<string, SquadPlayer>()
  for (const player of [...prepared].sort((a, b) => a.number - b.number)) {
    if (
      player.team !== team ||
      player.name.trim() ||
      player.squadId !== undefined
    )
      continue
    const member = candidates.find(
      (member) =>
        !used.has(member.id) &&
        squadRole(member.position) === slotRole(player.number, formation),
    )
    if (member) {
      used.add(member.id)
      assignments.set(player.id, member)
    }
  }
  return prepared.map((player) => {
    const member = assignments.get(player.id)
    return member
      ? {
          ...player,
          name: member.name.slice(0, 30),
          squadId: member.id,
          photo: member.photo,
        }
      : player
  })
}

export function assignCustomPlayer(
  players: readonly Player[],
  targetId: string,
  member: SquadPlayer,
): Player[] {
  const assigned = assignSquadPlayer(players, targetId, member.id, [member])
  return assigned.map((player) =>
    player.id === targetId && player.squadId === member.id
      ? { ...player, custom: true }
      : player,
  )
}
