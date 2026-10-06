export const FORMATIONS = [
  '4-3-3',
  '4-4-2',
  '4-2-3-1',
  '3-5-2',
  '5-3-2',
  '4-1-4-1',
  '4-5-1',
  '4-4-1-1',
  '4-1-2-1-2',
  '4-3-2-1',
  '3-4-3',
  '3-4-2-1',
  '5-4-1',
] as const
export type Formation = (typeof FORMATIONS)[number]
export type Team = 'home' | 'away'
export type Position = Readonly<{ x: number; y: number }>
export type Player = Position &
  Readonly<{
    id: string
    team: Team
    number: number
    name: string
    squadId?: number
    photo?: string
    custom?: boolean
  }>

export function createTeam(team: Team, formation: Formation): Player[] {
  const rows = formation.split('-').map(Number)
  const positions: Position[] = [{ x: 50, y: 92 }]
  rows.forEach((count, row) => {
    for (let index = 0; index < count; index++) {
      positions.push({
        x: (100 * (index + 1)) / (count + 1),
        y: 78 - (row * 24) / (rows.length - 1),
      })
    }
  })
  return positions.map((position, index) => ({
    ...position,
    y: team === 'home' ? position.y : 100 - position.y,
    id: `${team}-${index + 1}`,
    team,
    number: index + 1,
    name: '',
  }))
}

export function applyFormation(
  players: readonly Player[],
  team: Team,
  formation: Formation,
): Player[] {
  const preset = createTeam(team, formation)
  return players.map((player) => {
    const position = preset.find((candidate) => candidate.id === player.id)
    return position ? { ...player, x: position.x, y: position.y } : player
  })
}

export function movePlayer(
  players: readonly Player[],
  id: string,
  position: Position,
): Player[] {
  if (!Number.isFinite(position.x) || !Number.isFinite(position.y))
    return [...players]
  return players.map((player) =>
    player.id === id
      ? {
          ...player,
          x: Math.max(4, Math.min(96, position.x)),
          y: Math.max(4, Math.min(96, position.y)),
        }
      : player,
  )
}
