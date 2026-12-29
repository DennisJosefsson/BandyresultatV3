import type { CompareGamesBase, CompareGamesWithAge } from '@/lib/types/game'
import type { GameListItem } from '@/components/Common/Records/GameList'
import { toGameListItem } from '@/components/Common/Records/gameListItem'

/** Cup games also show the name of the cup, and latest wins how long ago they were. */
export const toCompareGameItem = (game: CompareGamesBase | CompareGamesWithAge): GameListItem => {
  const { serieName } = game.serie
  const item = toGameListItem({
    ...game,
    serieName: game.category.includes('cup-')
      ? `${serieName}, ${game.competition.competitionName}`
      : serieName,
  })
  const age = 'age' in game ? game.age : null

  return { ...item, note: [item.note, age].filter(Boolean).join(' ') || null }
}
