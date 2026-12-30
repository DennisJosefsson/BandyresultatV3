import type { PlayoffGroup } from '@/lib/types/table'
import type { SeriesGamesV2 } from '@/lib/types/game'

/** Goals for the home and the away team, after extra time and penalties. */
export const getGoals = (game: SeriesGamesV2): [number, number] | null => {
  if (!game.played) return null
  const [home, away] = (game.otResult || `${game.homeGoal}-${game.awayGoal}`).split('-').map(Number)
  return Number.isNaN(home) || Number.isNaN(away) ? null : [home, away]
}

const getTeamGoals = (game: SeriesGamesV2, teamId: number) =>
  getGoals(game)?.[game.homeTeamId === teamId ? 0 : 1] ?? 0

/**
 * The figure next to each team: goals when a single game decides, and
 * otherwise wins. Null before the first game.
 */
export const getGroupScore = (
  { games }: PlayoffGroup,
  team: { teamId: number; winCount: number },
): number | null => {
  if (!games.some((game) => game.played)) return null
  return games.length === 1 ? getTeamGoals(games[0], team.teamId) : team.winCount
}

/** Total goals, for groups that ended with as many wins for both teams. */
export const getTotalGoals = ({ games, groupArray }: PlayoffGroup): string | null => {
  if (games.length < 2 || groupArray.length !== 2) return null
  if (games.some((game) => !game.played)) return null
  if (groupArray[0].winCount !== groupArray[1].winCount) return null

  return groupArray
    .map(({ team }) => games.reduce((sum, game) => sum + getTeamGoals(game, team.teamId), 0))
    .join('-')
}

/**
 * The winner of a final, which is replayed until it has one. The exception is
 * a shared title, where both teams of a drawn final were given the win.
 */
export const getFinalWinnerIds = (
  games: Array<SeriesGamesV2>,
  isSharedTitle = false,
): Array<number> => {
  const lastGame = games.at(-1)
  const goals = lastGame ? getGoals(lastGame) : null
  if (!lastGame || !goals) return []
  if (goals[0] === goals[1]) {
    return isSharedTitle ? [lastGame.homeTeamId, lastGame.awayTeamId] : []
  }
  return [goals[0] > goals[1] ? lastGame.homeTeamId : lastGame.awayTeamId]
}
