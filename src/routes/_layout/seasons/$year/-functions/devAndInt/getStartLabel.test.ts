import { expect, test } from 'vitest'
import { getStartLabel } from './getStartLabel'

const fromZero = { totalGames: 0, totalPoints: 0 }

test('has no label when all teams start from zero', () => {
  expect(getStartLabel([fromZero, fromZero])).toBeNull()
})

test('names bonus points, also when only some teams have them', () => {
  expect(getStartLabel([fromZero, { totalGames: 0, totalPoints: 3 }])).toBe('Bonuspoäng')
})

test('names games from an earlier serie, also without points', () => {
  expect(getStartLabel([{ totalGames: 14, totalPoints: 0 }, fromZero])).toBe('Tidigare matcher')
})
