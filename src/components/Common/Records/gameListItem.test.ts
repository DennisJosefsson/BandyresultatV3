import { expect, test } from 'vitest'
import { toGameListItem } from './gameListItem'

type SeasonGame = Parameters<typeof toGameListItem>[0]

const game = {
  gameId: 1,
  date: '2024-03-07',
  serieName: 'Semifinal 1',
  home: {},
  away: {},
  homeTeamId: 1,
  awayTeamId: 2,
  homeGoal: 4,
  awayGoal: 4,
  result: '4-4',
  otResult: null,
  halftimeResult: '2-1',
  extraTime: false,
  penalties: false,
} as SeasonGame

test('shows the result and the half-time result', () => {
  expect(toGameListItem(game)).toMatchObject({
    result: '4-4',
    resultDetail: 'Halvtid 2-1',
    note: null,
  })
})

test('shows the result of a game with an empty overtime result', () => {
  expect(toGameListItem({ ...game, otResult: '' })).toMatchObject({
    result: '4-4',
    note: null,
  })
})

test('shows the final result of a game decided after full time, and how', () => {
  const extraTime = toGameListItem({ ...game, otResult: '5-4', extraTime: true })
  const penalties = toGameListItem({ ...game, otResult: '5-4', extraTime: true, penalties: true })
  const unknown = toGameListItem({ ...game, otResult: '5-4' })

  expect(extraTime.result).toBe('5-4')
  expect(extraTime.note).toBe('4-4 vid full tid och matchen avgjordes i förlängningen.')
  expect(penalties.note).toBe('4-4 vid full tid och matchen avgjordes på straffar.')
  expect(unknown.note).toBe('4-4 vid full tid och matchen avgjordes på okänt vis.')
})

test('has no result for a game that has not been played', () => {
  const upcoming = {
    ...game,
    played: false,
    homeGoal: null,
    awayGoal: null,
    result: null,
    halftimeResult: null,
  }

  expect(toGameListItem(upcoming)).toMatchObject({ result: null, resultDetail: null, note: null })
})
