import { expect, test } from 'vitest'
import { groupByDate } from './groupByDate'

test('gathers the games of each date in the order they come', () => {
  const [a, b, c] = [
    { gameId: 1, date: '2026-11-18' },
    { gameId: 2, date: '2026-11-18' },
    { gameId: 3, date: '2026-11-17' },
  ]

  expect(groupByDate([a, b, c])).toEqual([
    { date: '2026-11-18', games: [a, b] },
    { date: '2026-11-17', games: [c] },
  ])
})
