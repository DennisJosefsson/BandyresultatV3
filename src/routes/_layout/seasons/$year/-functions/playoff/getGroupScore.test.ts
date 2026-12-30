import { expect, test } from 'vitest'
import type { PlayoffGroup } from '@/lib/types/table'
import type { SeriesGamesV2 } from '@/lib/types/game'
import { getFinalWinnerIds, getGroupScore, getTotalGoals } from './getGroupScore'

const game = (
  home: number,
  away: number,
  result: string | null,
  otResult: string | null = null,
) => {
  const [homeGoal, awayGoal] = result?.split('-').map(Number) ?? [null, null]
  return {
    homeTeamId: home,
    awayTeamId: away,
    result,
    otResult,
    homeGoal,
    awayGoal,
    played: result !== null,
  } as SeriesGamesV2
}

const group = (games: Array<SeriesGamesV2>, wins: [number, number]) =>
  ({
    games,
    groupArray: [
      { team: { teamId: 1 }, winCount: wins[0] },
      { team: { teamId: 2 }, winCount: wins[1] },
    ],
  }) as PlayoffGroup

const scores = (playoffGroup: PlayoffGroup) =>
  playoffGroup.groupArray.map(({ team, winCount }) =>
    getGroupScore(playoffGroup, { teamId: team.teamId, winCount }),
  )

test('counts goals when there is a single game', () => {
  expect(scores(group([game(2, 1, '3-5')], [1, 0]))).toEqual([5, 3])
})

test('counts goals in extra time in a single game', () => {
  expect(scores(group([game(1, 2, '3-3', '4-3')], [1, 0]))).toEqual([4, 3])
})

test('counts wins when there are more games, also before all are played', () => {
  expect(scores(group([game(1, 2, '4-2'), game(2, 1, null)], [1, 0]))).toEqual([1, 0])
})

test('has no score before the first game', () => {
  expect(scores(group([game(1, 2, null), game(2, 1, null)], [0, 0]))).toEqual([null, null])
  expect(scores(group([game(1, 2, null)], [0, 0]))).toEqual([null, null])
})

test('adds up the goals when both teams have as many wins', () => {
  expect(getTotalGoals(group([game(1, 2, '4-2'), game(2, 1, '8-1')], [1, 1]))).toBe('5-10')
})

test('does not add up goals when wins decide or games remain', () => {
  expect(getTotalGoals(group([game(1, 2, '4-2'), game(2, 1, '1-3')], [2, 0]))).toBeNull()
  expect(
    getTotalGoals(group([game(1, 2, '4-2'), game(2, 1, '8-1'), game(1, 2, null)], [1, 1])),
  ).toBeNull()
  expect(getTotalGoals(group([game(1, 2, '4-2')], [1, 0]))).toBeNull()
})

test('takes the winner of a final from the last game', () => {
  expect(getFinalWinnerIds([game(1, 2, '2-2'), game(1, 2, '0-3')])).toEqual([2])
  expect(getFinalWinnerIds([game(1, 2, '3-3', '4-3')])).toEqual([1])
})

test('has no winner of a final that is drawn or not played', () => {
  expect(getFinalWinnerIds([game(1, 2, '2-2')])).toEqual([])
  expect(getFinalWinnerIds([game(1, 2, '2-2'), game(1, 2, null)])).toEqual([])
  expect(getFinalWinnerIds([])).toEqual([])
})

test('has two winners when the title was shared', () => {
  expect(getFinalWinnerIds([game(1, 2, '1-1')], true)).toEqual([1, 2])
})
