import { beforeEach, expect, test } from 'vitest'
import { eq } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  createSeason,
  createSerie,
  createTeams,
  playGame,
  refreshTableViews,
  resetDb,
} from '@tests/db/helpers'
import { competitions, series } from '@/db/schema'
import { db } from '@/db'
import { getCupSeriesTables } from './getCupSeriesTables'
import { getCupPlayoffTables } from './getCupPlayoffTables'
import { getCupGames } from './getCupGames'

beforeEach(resetDb)

const createCup = async () => {
  const season = await createSeason({ intYear: 2024 })
  await db
    .update(competitions)
    .set({ competitionName: 'Svenska Cupen', isCup: true })
    .where(eq(competitions.competitionId, season.competitionId))
  return season
}

const createGroup = async (
  season: Awaited<ReturnType<typeof createCup>>,
  teamIds: Array<number>,
) => {
  const serie = await createSerie({ season, group: 'A', teamIds })
  await db.update(series).set({ category: 'cup-regular' }).where(eq(series.serieId, serie.serieId))
  return serie
}

const data = { competitionName: 'Svenska_Cupen', seasonYear: '2023/2024', women: false }

const getTables = async () => {
  await refreshTableViews()
  const response = await callServerFn(() => getCupSeriesTables({ data }))
  if (response?.status !== 200) throw new Error('Missing cup tables')
  return response
}

test('counts the table rows of the cup', async () => {
  const season = await createCup()
  const [a, b, c] = await createTeams(['A', 'B', 'C'])
  const serie = await createGroup(season, [a, b, c])
  await playGame(serie, a, b, '3-1')

  const { tables, tableLength } = await getTables()
  expect(tableLength).toBe(3)
  expect(tables[0].tableArray?.map((row) => [row.team.teamId, row.totalPoints])).toEqual([
    [a, 2],
    [c, 0],
    [b, 0],
  ])
})

test('has no table rows for a group without teams', async () => {
  await createGroup(await createCup(), [])

  const { tableLength } = await getTables()
  expect(tableLength).toBe(0)
})

test('tells a cup without series from one without games', async () => {
  const season = await createCup()
  const getGames = () => callServerFn(() => getCupGames({ data }))

  expect(await getGames()).toMatchObject({
    status: 404,
    message: 'Turneringen har inga serier än.',
  })

  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createGroup(season, [a, b])
  expect(await getGames()).toMatchObject({
    status: 404,
    message: 'Inga matcher inlagda i cupen.',
  })

  await playGame(serie, a, b, '3-1')
  const response = await getGames()
  if (response?.status !== 200) throw new Error('Missing cup games')
  expect(response.played).toHaveLength(1)
  expect(response.unplayed).toHaveLength(0)
})

test('does not count group series as playoffs', async () => {
  await createGroup(await createCup(), [])

  const response = await callServerFn(() =>
    getCupPlayoffTables({ data: { competitionName: 'Svenska_Cupen', year: 2024, women: false } }),
  )
  expect(response).toMatchObject({ status: 404, message: 'Turneringen har inga serier än.' })
})

test('sorts the groups of the cup by level and then by name', async () => {
  const season = await createCup()
  for (const [serieName, level] of [
    ['Kval', 1090],
    ['Grupp B', 1000],
    ['Grupp A', 1000],
  ] as const) {
    const serie = await createGroup(season, [])
    await db.update(series).set({ serieName, level }).where(eq(series.serieId, serie.serieId))
  }

  const { tables } = await getTables()
  expect(tables.map((table) => table.serieName)).toEqual(['Grupp A', 'Grupp B', 'Kval'])
})
