import { expect, test } from 'vitest'
import { getMatchDays } from './getMatchDays'

const game = (gameId: number, level: number, date = '2026-12-30') => ({
  gameId,
  level,
  date,
  homeTeamId: gameId * 10,
  awayTeamId: gameId * 10 + 1,
})

const ids = (games: Array<{ gameId: number }>) => games.map(({ gameId }) => gameId)

test('keeps the lower divisions apart from the highest', () => {
  const [day] = getMatchDays([game(1, 200), game(2, 300), game(3, 300), game(4, 400)], [])

  expect(ids(day.main)).toEqual([1])
  expect(ids(day.other)).toEqual([2, 3, 4])
})

test('keeps cup games with the highest division', () => {
  const [day] = getMatchDays([game(1, 300), game(2, 300), game(3, 400), game(4, 1000)], [])

  expect(ids(day.main)).toEqual([4])
  expect(ids(day.other)).toEqual([1, 2, 3])
})

test('puts favourite teams first, whatever their division', () => {
  const games = [game(1, 200), game(2, 300), game(3, 300), game(4, 400), game(5, 400)]
  const [day] = getMatchDays(games, [41])

  expect(ids(day.main)).toEqual([4, 1])
  expect(ids(day.other)).toEqual([2, 3, 5])
})

test('shows everything when only one or two games would be hidden', () => {
  const [day] = getMatchDays([game(1, 200), game(2, 300), game(3, 400)], [])

  expect(ids(day.main)).toEqual([1, 2, 3])
  expect(day.other).toEqual([])
})

test('shows the lower divisions on days without other games', () => {
  const [day] = getMatchDays([game(1, 300), game(2, 300), game(3, 400)], [])

  expect(ids(day.main)).toEqual([1, 2, 3])
  expect(day.other).toEqual([])
})

test('splits each day on its own', () => {
  const days = getMatchDays([game(1, 200), game(2, 300, '2026-12-31')], [])

  expect(days.map(({ date, main }) => [date, ids(main)])).toEqual([
    ['2026-12-30', [1]],
    ['2026-12-31', [2]],
  ])
})
