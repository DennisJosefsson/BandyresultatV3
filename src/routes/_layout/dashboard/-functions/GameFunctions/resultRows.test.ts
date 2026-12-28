import { describe, expect, test } from 'vitest'
import { getChangedRows, getRowErrors, sortByDate, toResultRow } from './resultRows'

const game = {
  gameId: 1,
  result: null,
  halftimeResult: null,
  otResult: null,
  date: '2026-12-26',
  women: false,
  homeTeamId: 1,
  awayTeamId: 2,
  penalties: null,
  extraTime: null,
  neutral: false,
  home: { teamGameId: 10 },
  away: { teamGameId: 11 },
}

const empty = toResultRow(game)

test('keeps that a game is on neutral ground', () => {
  expect(toResultRow({ ...game, neutral: true }).neutral).toBe(true)
  expect(toResultRow({ ...game, neutral: false }).neutral).toBe(false)
})

test('puts the newest date first and keeps the order within a date', () => {
  const games = [
    { id: 1, date: '2026-12-20' },
    { id: 2, date: '2026-12-26' },
    { id: 3, date: '2026-12-20' },
  ]

  expect(sortByDate(games).map(({ id }) => id)).toEqual([2, 1, 3])
})

describe('changed rows', () => {
  test('are the only ones sent', () => {
    const filled = { ...empty, result: '4-3' }

    expect(getChangedRows([empty, filled, empty], [empty, empty, empty])).toEqual([
      { row: filled, index: 1 },
    ])
  })

  test('do not include a row that was emptied again', () => {
    const neutral = { ...empty, neutral: true }

    expect(getChangedRows([neutral], [neutral])).toEqual([])
  })
})

describe('errors', () => {
  test('are not given for untouched rows', () => {
    expect(getRowErrors([empty, { ...empty, result: '4-3' }], [empty, empty])).toEqual({})
  })

  test('say that a changed row needs a result', () => {
    expect(getRowErrors([empty, { ...empty, date: '2026-12-27' }], [empty, empty])).toEqual({
      'gameArray[1].result': { message: 'Resultat saknas.' },
    })
  })

  test('point out each faulty field', () => {
    const row = { ...empty, result: '4', otResult: 'x', date: 'i dag' }

    expect(Object.keys(getRowErrors([row], [empty])).sort()).toEqual([
      'gameArray[0].date',
      'gameArray[0].otResult',
      'gameArray[0].result',
    ])
  })
})
