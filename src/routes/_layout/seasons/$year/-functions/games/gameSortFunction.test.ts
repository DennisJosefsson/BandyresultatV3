import { expect, test } from 'vitest'
import type { Serie } from '@/lib/types/serie'
import type { Game } from '@/lib/types/game'
import { sortGames } from './gameSortFunction'

const game = (gameId: number, date: string) => ({ gameId, date }) as Game

const serie = {
  group: 'elitserien',
  serieName: 'Elitserien',
  comment: null,
  level: 200,
} as Serie

test('groups games by date and keeps their order', () => {
  const { played, unplayed, playedLength, unplayedLength } = sortGames({
    playedGamesArray: [game(3, '2025-01-12'), game(1, '2025-01-10'), game(4, '2025-01-12')],
    unplayedGamesArray: [game(5, '2025-02-01')],
    serie,
  })

  expect(played).toMatchObject({
    group: 'elitserien',
    name: 'Elitserien',
    level: 200,
    dates: [
      {
        date: '2025-01-12',
        games: [{ gameId: 3 }, { gameId: 4 }],
      },
      { date: '2025-01-10', games: [{ gameId: 1 }] },
    ],
  })
  expect(unplayed.dates).toHaveLength(1)
  expect([playedLength, unplayedLength]).toEqual([3, 1])
})

test('no games gives no dates', () => {
  const { played } = sortGames({
    playedGamesArray: [],
    unplayedGamesArray: [],
    serie,
  })

  expect(played.dates).toEqual([])
})
