import { expect, test } from 'vitest'
import { cleanSearch, describeSearch, formatSeason, sortTeams } from './searchForm'

const teams: Record<number, string> = { 1: 'Edsbyns IF', 2: 'IK Sirius' }
const describe = (search: Parameters<typeof describeSearch>[0]) =>
  describeSearch(search, (teamId) => teams[teamId])

test('leaves out empty fields and defaults', () => {
  expect(
    cleanSearch({
      teamId: 1,
      opponentId: undefined,
      result: '',
      limit: 10,
      order: 'desc',
      orderVar: 'totalGoals',
      gameResult: 'all',
    }),
  ).toEqual({ teamId: 1, orderVar: 'totalGoals' })
})

test('keeps a comparison only together with its number', () => {
  expect(cleanSearch({ goalsScored: 0, goalDiffOperator: 'eq' })).toEqual({
    goalsScored: 0,
    goalsScoredOperator: 'gte',
  })
})

test('leaves out the categories when all are chosen', () => {
  expect(
    cleanSearch({
      categoryArray: [
        'regular',
        'qualification',
        'playoffseries',
        'eight',
        'quarter',
        'semi',
        'final',
      ],
    }),
  ).toEqual({})
  expect(cleanSearch({ categoryArray: ['final'] })).toEqual({ categoryArray: ['final'] })
})

test('names seasons by the years they were played', () => {
  expect(formatSeason(1963)).toBe('1963')
  expect(formatSeason(1964)).toBe('1963/1964')
})

test('describes a search in words', () => {
  expect(describe({})).toEqual(['senaste först'])
  expect(
    describe({
      teamId: 1,
      opponentId: 2,
      homeGame: 'away',
      gameResult: 'win',
      goalsScored: 5,
      goalDiff: 3,
      goalDiffOperator: 'eq',
      categoryArray: ['final', 'semi'],
      startSeason: 2010,
      orderVar: 'date',
      order: 'asc',
    }),
  ).toEqual([
    'Edsbyns IF',
    'mot IK Sirius',
    'borta',
    'vinst',
    'minst 5 gjorda mål',
    'exakt 3 måls skillnad',
    'semifinal eller final',
    'från 2009/2010',
    'äldsta först',
  ])
})

test('says that a draw is counted at full time', () => {
  expect(describe({ gameResult: 'draw' })).toContain('oavgjort efter full tid')
})

test('describes a single season', () => {
  expect(describe({ startSeason: 1955, endSeason: 1955 })).toContain('säsongen 1955')
})

test('lists the top division teams of both genders before all others', () => {
  const list = [
    { name: 'A-top-women', women: true, isTopDivision: true },
    { name: 'B-top-men', women: false, isTopDivision: true },
    { name: 'C-top-men', women: false, isTopDivision: true },
    { name: 'A-women', women: true, isTopDivision: false },
    { name: 'B-men', women: false, isTopDivision: false },
  ]
  const names = (women: boolean) => sortTeams(list, women).map(({ name }) => name)

  expect(names(false)).toEqual(['B-top-men', 'C-top-men', 'A-top-women', 'B-men', 'A-women'])
  expect(names(true)).toEqual(['A-top-women', 'B-top-men', 'C-top-men', 'A-women', 'B-men'])
})
