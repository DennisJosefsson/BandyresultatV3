import { describe, expect, test } from 'vitest'
import { parseSearchRequest } from './parseSearchRequest'

const maxSeason = { year: '2025/2026' }

const parse = (request: object) => {
  const result = parseSearchRequest(request, maxSeason)
  if (!result.success) throw result.error
  return result.data
}

const errorsFor = (request: object) =>
  parseSearchRequest(request, maxSeason).error?.issues.map((issue) => issue.message)

test('an empty search covers every season and category', () => {
  expect(parse({})).toMatchObject({
    categoryArray: [
      'final',
      'semi',
      'quarter',
      'eight',
      'regular',
      'qualification',
      'playoffseries',
    ],
    startSeason: '1906',
    endSeason: '2026',
    order: 'desc',
    orderVar: 'date',
    limit: 10,
    gameResult: 'all',
    homeGame: 'all',
    selectedGender: 'all',
  })
})

test('unknown options fall back to their defaults', () => {
  expect(parse({ order: 'sideways', limit: 500, gameResult: 'maybe' })).toMatchObject({
    order: 'desc',
    limit: 10,
    gameResult: 'all',
  })
})

describe('seasons', () => {
  test('the first season is given by its later year', () => {
    // 2020 means 2019/2020, which starts in 2019.
    expect(parse({ startSeason: 2020, endSeason: 2020 })).toMatchObject({
      startSeason: '2019',
      endSeason: '2020',
    })
  })

  test.each([
    [{ startSeason: 2021, endSeason: 2020 }, '"Första år" kan inte komma efter "Sista år"'],
    [{ startSeason: 1906 }, 'Första året kan inte vara före 1907'],
    [{ startSeason: 2027 }, 'Första året kan inte vara efter 2026'],
    [{ endSeason: 1906 }, 'Sista året kan inte vara före 1907'],
  ])('rejects %o', (request, message) => {
    expect(errorsFor(request)).toContain(message)
  })

  test('needs the latest season', () => {
    expect(() => parseSearchRequest({}, undefined)).toThrow('Missing maxSeason')
  })
})

describe('teams', () => {
  test('accepts a team with an opponent', () => {
    expect(parse({ teamId: 1, opponentId: 2 })).toMatchObject({
      teamId: 1,
      opponentId: 2,
    })
  })

  test('rejects a team against itself', () => {
    expect(errorsFor({ teamId: 1, opponentId: 1 })).toEqual([
      'Lag och motståndare får inte vara samma.',
    ])
  })

  test('rejects an opponent without a team', () => {
    expect(errorsFor({ opponentId: 2 })).toEqual(['Kan inte välja motståndare utan att välja lag.'])
  })
})

describe('result and date', () => {
  test.each([
    { result: '5-4' },
    { result: '' },
    { inputDate: '26/12' },
    { inputDate: '' },
    { goalDiff: -3 },
  ])('accepts %o', (request) => {
    expect(parse(request)).toMatchObject(request)
  })

  test.each([
    [{ result: '5' }, 'Felaktigt resultatformat'],
    [{ inputDate: '32/1' }, 'Fel datumformat'],
    [{ inputDate: '1/13' }, 'Fel datumformat'],
    [{ inputDate: '0/5' }, 'Fel datumformat'],
    [{ goalsScored: -1 }, 'Gjorda mål måste vara 0 eller större än 0.'],
    [{ goalsConceded: 1.5 }, 'Insläppta mål måste vara ett heltal.'],
  ])('rejects %o', (request, message) => {
    expect(JSON.stringify(errorsFor(request))).toContain(message)
  })
})
