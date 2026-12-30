import { beforeEach, expect, test } from 'vitest'
import { eq } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  createSeason,
  createSerie,
  createTeams,
  playGame,
  refreshViews,
  resetDb,
} from '@tests/db/helpers'
import { playoffseason, series, teamgames } from '@/db/schema'
import { db } from '@/db'
import { getPlayoffTable } from './getPlayoffTable'

beforeEach(resetDb)

const createDrawnFinal = async () => {
  const season = await createSeason({ intYear: 1912 })
  const teamIds = await createTeams(['A', 'B'])
  await db.insert(playoffseason).values({ seasonId: season.seasonId, women: false })
  const serie = await createSerie({
    season,
    group: 'final',
    teamIds,
  })
  await db
    .update(series)
    .set({ category: 'final', level: 100 })
    .where(eq(series.serieId, serie.serieId))
  return playGame(serie, teamIds[0], teamIds[1], '1-1')
}

const getTable = async () => {
  await refreshViews('mv_playoff')
  const response = await callServerFn(() => getPlayoffTable({ data: { year: 1912, women: false } }))
  if (response?.status !== 200) throw new Error('Missing playoff table')
  return response
}

test('shares the title when both teams were given the win of a drawn final', async () => {
  const { gameId } = await createDrawnFinal()
  await db.update(teamgames).set({ win: true }).where(eq(teamgames.gameId, gameId))

  const table = await getTable()
  expect(table.finalGames?.games).toHaveLength(1)
  expect(table.isSharedTitle).toBe(true)
})

test('does not share the title of a final that is only drawn', async () => {
  await createDrawnFinal()

  const table = await getTable()
  expect(table.finalGames?.games).toHaveLength(1)
  expect(table.isSharedTitle).toBe(false)
})
