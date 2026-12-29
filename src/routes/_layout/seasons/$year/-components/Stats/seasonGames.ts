import type { MaxMinGames } from '@/lib/types/stats'
import type { GameListItem } from '@/components/Common/Records/GameList'

type SeasonGame = MaxMinGames['maxGoalGames'][number]

export const toGameListItem = (game: SeasonGame): GameListItem => ({
  gameId: game.gameId,
  date: game.date,
  serieName: game.serieName,
  home: { ...game.home, teamId: game.homeTeamId },
  away: { ...game.away, teamId: game.awayTeamId },
  // Games without overtime have either null or an empty string.
  result: game.otResult || `${game.homeGoal}-${game.awayGoal}`,
  resultDetail: game.halftimeResult ? `Halvtid ${game.halftimeResult}` : null,
  note: game.otResult
    ? `${game.result} vid full tid och matchen avgjordes ${getDecidedBy(game)}.`
    : null,
})

function getDecidedBy({ penalties, extraTime }: SeasonGame) {
  if (penalties) return 'på straffar'
  if (extraTime) return 'i förlängningen'
  return 'på okänt vis'
}
