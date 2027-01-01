import { expect, test } from 'vitest'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import { getCurrentIntervalTable } from './getCurrentIntervalTable'

type Result = [scored: number, conceded: number]

/** A team's total after the given games. */
const total = (teamId: number, date: string, results: Array<Result>): ReturnDevDataTableItem => {
  const sum = (count: (result: Result) => number) =>
    results.reduce((acc, result) => acc + count(result), 0)
  const won = sum(([s, c]) => (s > c ? 1 : 0))
  const draws = sum(([s, c]) => (s === c ? 1 : 0))
  const scored = sum(([s]) => s)
  const conceded = sum(([, c]) => c)
  const name = `Team ${teamId}`

  return {
    date,
    teamId,
    position: teamId,
    totalGames: results.length,
    totalWins: won,
    totalDraws: draws,
    totalLost: results.length - won - draws,
    totalGoalsScored: scored,
    totalGoalsConceded: conceded,
    totalGoalDifference: scored - conceded,
    totalPoints: won * 2 + draws,
    team: { teamId, name, shortName: name, casualName: name },
    arrowDirection: null,
  } as ReturnDevDataTableItem
}

// Team 1 against team 2: 5-1, 2-2 and 0-3. The first date is the day before.
const teamOne: Array<Result> = [
  [5, 1],
  [2, 2],
  [0, 3],
]
const teamTwo: Array<Result> = [
  [1, 5],
  [2, 2],
  [3, 0],
]
const tables = ['2023-11-01', '2023-11-02', '2023-11-05', '2023-11-09'].map((date, played) => ({
  date,
  table: [total(1, date, teamOne.slice(0, played)), total(2, date, teamTwo.slice(0, played))],
}))
const last = tables.length - 1

const getRows = (range: Array<number>) =>
  getCurrentIntervalTable({ range, tables })?.table.map((row) => [
    row.teamId,
    row.totalGames,
    row.totalGoalsScored,
    row.totalGoalsConceded,
    row.totalPoints,
  ])

test('counts all games from the start to the last date', () => {
  expect(getRows([0, last])).toEqual([
    [1, 3, 7, 6, 3],
    [2, 3, 6, 7, 3],
  ])
})

test('counts the games on both the first and the last date of the range', () => {
  expect(getRows([2, last])).toEqual([
    [2, 2, 5, 2, 3],
    [1, 2, 2, 5, 1],
  ])
})

test('counts a single date', () => {
  expect(getRows([last, last])).toEqual([
    [2, 1, 3, 0, 2],
    [1, 1, 0, 3, 0],
  ])
})

test('has no table for an end far after the last date', () => {
  expect(getCurrentIntervalTable({ range: [0, tables.length + 1], tables })).toBeUndefined()
})

test('has no table for an end one step after the last date', () => {
  expect(getCurrentIntervalTable({ range: [0, tables.length], tables })).toBeUndefined()
})
