import { describe, expect, test } from 'vitest'
import { parseGameResult, parseNewGameWithResult } from './parseGameResults'

const HOME = 1
const AWAY = 2

const input = {
  homeTeamId: HOME,
  awayTeamId: AWAY,
  result: '5-4',
  halftimeResult: '2-3',
  otResult: '',
  date: '2025-01-15',
  seasonId: 10,
  serieId: 20,
  women: false,
  penalties: false,
  extraTime: false,
  playoff: false,
}

const parse = (overrides: Partial<typeof input> & { neutral?: boolean } = {}) =>
  parseNewGameWithResult.parse({ ...input, ...overrides })

describe('full time', () => {
  test('a home win gives the home team 2 points', () => {
    const { game, homeTeamTeamGame, awayTeamTeamGame } = parse()

    expect(game).toMatchObject({ homeGoal: 5, awayGoal: 4 })
    expect(homeTeamTeamGame).toMatchObject({
      teamId: HOME,
      opponentId: AWAY,
      goalsScored: 5,
      goalsConceded: 4,
      goalDifference: 1,
      win: true,
      draw: false,
      lost: false,
      points: 2,
      homeGame: true,
    })
    expect(awayTeamTeamGame).toMatchObject({
      teamId: AWAY,
      opponentId: HOME,
      goalsScored: 4,
      goalsConceded: 5,
      goalDifference: -1,
      win: false,
      draw: false,
      lost: true,
      points: 0,
      homeGame: false,
    })
  })

  test('an away win gives the away team 2 points', () => {
    const { homeTeamTeamGame, awayTeamTeamGame } = parse({
      result: '1-10',
      halftimeResult: '',
    })

    expect(homeTeamTeamGame).toMatchObject({ lost: true, points: 0 })
    expect(awayTeamTeamGame).toMatchObject({
      win: true,
      points: 2,
      goalDifference: 9,
    })
  })

  test('a draw gives both teams 1 point', () => {
    const { homeTeamTeamGame, awayTeamTeamGame } = parse({
      result: '4-4',
    })

    for (const teamGame of [homeTeamTeamGame, awayTeamTeamGame]) {
      expect(teamGame).toMatchObject({
        win: false,
        draw: true,
        lost: false,
        points: 1,
        goalDifference: 0,
      })
    }
  })
})

describe('halves', () => {
  test('splits the result into halves with their own points', () => {
    // 2-3 at half time and 5-4 at the end is 3-1 in the second half.
    const { homeTeamTeamGame, awayTeamTeamGame } = parse()

    expect(homeTeamTeamGame).toMatchObject({
      firstHalfGoalsScored: 2,
      firstHalfGoalsConceded: 3,
      firstHalfLost: true,
      firstHalfPoints: 0,
      secondHalfGoalsScored: 3,
      secondHalfGoalsConceded: 1,
      secondHalfGoalDifference: 2,
      secondHalfWin: true,
      secondHalfPoints: 2,
    })
    expect(awayTeamTeamGame).toMatchObject({
      firstHalfWin: true,
      firstHalfPoints: 2,
      secondHalfGoalsScored: 1,
      secondHalfLost: true,
      secondHalfPoints: 0,
    })
  })

  test('leaves the halves empty when the half-time result is unknown', () => {
    const { game, homeTeamTeamGame, awayTeamTeamGame } = parse({
      halftimeResult: '',
    })

    expect(game).toMatchObject({
      halftimeHomeGoal: null,
      halftimeAwayGoal: null,
    })
    for (const teamGame of [homeTeamTeamGame, awayTeamTeamGame]) {
      expect(teamGame).toMatchObject({
        firstHalfGoalsScored: null,
        firstHalfPoints: null,
        firstHalfWin: null,
        secondHalfGoalsScored: null,
        secondHalfPoints: null,
        secondHalfWin: null,
      })
    }
  })
})

test('extra time decides the game but not the points', () => {
  const { game, homeTeamTeamGame, awayTeamTeamGame } = parse({
    result: '4-4',
    otResult: '4-5',
    extraTime: true,
  })

  expect(game).toMatchObject({
    result: '4-4',
    otResult: '4-5',
    homeGoal: 4,
    awayGoal: 5,
  })
  expect(homeTeamTeamGame).toMatchObject({
    draw: true,
    points: 1,
    goalsScored: 4,
    otWin: false,
    otLost: true,
  })
  expect(awayTeamTeamGame).toMatchObject({
    draw: true,
    points: 1,
    goalsScored: 4,
    otWin: true,
    otLost: false,
    otGoalsScored: 5,
  })
})

test('nobody plays at home on neutral ground', () => {
  const { homeTeamTeamGame, awayTeamTeamGame } = parse({
    neutral: true,
  })

  for (const teamGame of [homeTeamTeamGame, awayTeamTeamGame]) {
    expect(teamGame).toMatchObject({ homeGame: false, neutral: true })
  }
})

describe('invalid input', () => {
  test.each([
    [{ result: '5' }, 'Fel resultatformat.'],
    [{ result: '100-1' }, 'Fel resultatformat.'],
    [{ halftimeResult: '2:1' }, 'Fel resultatformat.'],
    [{ otResult: 'x' }, 'Fel resultatformat.'],
    [{ date: '2025-02-30' }, 'Fel datumformat.'],
    [{ awayTeamId: HOME }, 'Lag-id kan inte vara samma.'],
  ])('rejects %o', (overrides, message) => {
    const result = parseNewGameWithResult.safeParse({
      ...input,
      ...overrides,
    })

    expect(result.error?.issues.map((i) => i.message)).toEqual([message])
  })
})

test('an update keeps the ids of the rows to change', () => {
  const ids = { gameId: 7, homeTeamGameId: 70, awayTeamGameId: 71 }

  expect(parseGameResult.parse({ ...input, ...ids })).toMatchObject({
    ...ids,
    homeTeamId: HOME,
    awayTeamId: AWAY,
  })
})
