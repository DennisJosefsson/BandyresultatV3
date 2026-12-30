import { groupByDate } from '@/components/Common/Games/groupByDate'

type Game = { date: string; level: number; homeTeamId: number; awayTeamId: number }

export type MatchDay<T> = {
  date: string
  /** The highest divisions, the cups and the favourite teams. */
  main: Array<T>
  /** Lower divisions, shown on request. */
  other: Array<T>
}

/** The highest division and its playoffs are below 300, and the cups start at 1000. */
const isLowerDivision = (level: number) => level >= 300 && level < 1000

/** Not worth a button for fewer games than this. */
const MIN_HIDDEN = 3

/** Splits each day's games, as some days have too many to show at once. */
export const getMatchDays = <T extends Game>(
  games: Array<T>,
  favTeams: Array<number>,
): Array<MatchDay<T>> =>
  groupByDate(games).map(({ date, games: dayGames }) => {
    const isFavourite = (game: T) =>
      favTeams.includes(game.homeTeamId) || favTeams.includes(game.awayTeamId)
    const favourites = dayGames.filter(isFavourite)
    const rest = dayGames.filter((game) => !isFavourite(game))
    const top = rest.filter((game) => !isLowerDivision(game.level))
    const other = rest.filter((game) => isLowerDivision(game.level))
    const main = [...favourites, ...top]

    if (main.length === 0 || other.length < MIN_HIDDEN) {
      return { date, main: [...main, ...other], other: [] }
    }
    return { date, main, other }
  })
