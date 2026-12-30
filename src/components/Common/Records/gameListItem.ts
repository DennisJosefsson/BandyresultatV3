import type { SeriesGamesV2 } from '@/lib/types/game'
import type { GameListItem } from './GameList'

type Game = Omit<SeriesGamesV2, 'played'> & {
  serieName: string
  /** Left out where all games have been played. */
  played?: boolean | null
  women?: boolean
}

export const toGameListItem = (game: Game): GameListItem => ({
  gameId: game.gameId,
  date: game.date,
  serieName: game.serieName,
  home: { ...game.home, teamId: game.homeTeamId },
  away: { ...game.away, teamId: game.awayTeamId },
  // Games without overtime have either null or an empty string.
  result: game.played === false ? null : game.otResult || `${game.homeGoal}-${game.awayGoal}`,
  resultDetail: game.halftimeResult ? `Halvtid ${game.halftimeResult}` : null,
  note: game.otResult
    ? `${game.result} vid full tid och matchen avgjordes ${getDecidedBy(game)}.`
    : null,
  women: game.women,
})

function getDecidedBy({ penalties, extraTime }: Game) {
  if (penalties) return 'på straffar'
  if (extraTime) return 'i förlängningen'
  return 'på okänt vis'
}
