import { beforeEach, expect, test } from 'vitest'
import { eq } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import { createSeason, createSerie, createTeams, playGame, resetDb } from '@tests/db/helpers'
import type { SearchForm } from '@/lib/types/search'
import { seasons } from '@/db/schema'
import { db } from '@/db'
import { getSearchResults } from './getSearchResults'

beforeEach(resetDb)

const search = async (data: SearchForm) => {
  const response = await callServerFn(() => getSearchResults({ data }))
  return response?.status === 200
    ? response.searchResult.map(({ gameId }) => gameId)
    : response?.status
}

const createSerieFor = async (intYear: number, year?: string) => {
  const season = await createSeason({ intYear })
  if (year) await db.update(seasons).set({ year }).where(eq(seasons.seasonId, season.seasonId))
  return createSerie({ season, group: 'elitserien', teamIds: [] })
}

test('finds only the chosen season, also when seasons have a single year', async () => {
  const [home, away] = await createTeams(['Hemma', 'Borta'])
  const games: Record<number, number> = {}
  for (const [intYear, year] of [
    [1962, '1962'],
    [1963, '1963'],
    [1964, undefined],
    [1965, undefined],
  ] as const) {
    const { gameId } = await playGame(await createSerieFor(intYear, year), home, away, '2-1')
    games[intYear] = gameId
  }

  expect(await search({ startSeason: 1963, endSeason: 1963 })).toEqual([games[1963]])
  expect(await search({ startSeason: 1964, endSeason: 1964 })).toEqual([games[1964]])
  expect(await search({ startSeason: 1964 })).toEqual([games[1965], games[1964]])
  expect(await search({ endSeason: 1962 })).toEqual([games[1962]])
})

test('reads the result from the side of the chosen team', async () => {
  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createSerieFor(2020)
  const { gameId: homeWin } = await playGame(serie, a, b, '5-2', { date: '2020-01-01' })
  const { gameId: awayWin } = await playGame(serie, b, a, '2-5', { date: '2020-01-02' })

  expect(await search({ result: '5-2' })).toEqual([homeWin])
  expect(await search({ result: '5-2', teamId: a })).toEqual([awayWin, homeWin])
  expect(await search({ result: '5-2', teamId: b })).toBe(404)
})

test('sorts by goals from the side that is highest or lowest', async () => {
  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createSerieFor(2020)
  const { gameId: small } = await playGame(serie, a, b, '3-1', { date: '2020-01-01' })
  const { gameId: large } = await playGame(serie, b, a, '9-0', { date: '2020-01-02' })
  const { gameId: middle } = await playGame(serie, a, b, '0-5', { date: '2020-01-03' })

  expect(await search({ orderVar: 'goalDifference' })).toEqual([large, middle, small])
  expect(await search({ orderVar: 'goalDifference', order: 'asc' })).toEqual([large, middle, small])
  expect(await search({ orderVar: 'goalsScored' })).toEqual([large, middle, small])
  expect(await search({ orderVar: 'totalGoals', order: 'asc' })).toEqual([small, middle, large])
})

test('sorts every game by the same side when no team is chosen', async () => {
  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createSerieFor(2020)
  // The home team wins every other game.
  const margins = [4, 9, 1, 12, 6, 3, 10, 2, 8, 5, 11, 7]
  const gameIds: Record<number, number> = {}
  for (const [index, margin] of margins.entries()) {
    const result = index % 2 === 0 ? `${margin}-0` : `0-${margin}`
    gameIds[margin] = (await playGame(serie, a, b, result)).gameId
  }
  const largestFirst = margins.toSorted((x, y) => y - x).map((margin) => gameIds[margin])
  const all = { limit: 20 } as const

  expect(await search({ ...all, orderVar: 'goalDifference' })).toEqual(largestFirst)
  expect(await search({ ...all, orderVar: 'goalDifference', order: 'asc' })).toEqual(largestFirst)
  expect(await search({ ...all, orderVar: 'goalsScored' })).toEqual(largestFirst)
  expect(await search({ ...all, orderVar: 'goalsConceded' })).toEqual(largestFirst)
})
