import { describe, expect, test } from 'vitest'
import { gameStreakRows, seasonStreakRows } from './streakRows'

const gameStreak = (count: number, day: number) => ({
  count,
  startDate: `2020-01-0${day}`,
  endDate: `2020-02-0${day}`,
})

describe('streak rows', () => {
  test('equally long streaks share a position, and the next one skips ahead', () => {
    const rows = gameStreakRows([
      gameStreak(9, 1),
      gameStreak(7, 2),
      gameStreak(7, 3),
      gameStreak(5, 4),
    ])

    expect(rows.map((row) => row.position)).toEqual([1, 2, 2, 4])
    expect(rows.map((row) => row.value)).toEqual([9, 7, 7, 5])
  })

  test('shows at most five streaks', () => {
    const streaks = [1, 2, 3, 4, 5, 6].map((day) => gameStreak(3, day))

    expect(gameStreakRows(streaks)).toHaveLength(5)
  })

  test('labels season streaks with the first and last season', () => {
    const rows = seasonStreakRows([{ count: 2, startYear: '1999/2000', endYear: '2000/2001' }])

    expect(rows[0].label).toBe('1999/2000 – 2000/2001')
  })
})
