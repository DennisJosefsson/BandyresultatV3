import { beforeEach, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { validateGroup } from '@/routes/_layout/seasons/$year/-functions/validateGroup'
import { getTables } from '@/routes/_layout/seasons/$year/-functions/tables/getTables'
import { getGroupStats } from '@/routes/_layout/seasons/$year/-functions/stats/getGroupStats'
import { getTeamsForGroupMap } from '@/routes/_layout/seasons/$year/-functions/map/getTeamsForGroupMap'
import { getGames } from '@/routes/_layout/seasons/$year/-functions/games/getGames'
import { getDevData } from '@/routes/_layout/seasons/$year/-functions/devAndInt/getDevData'
import {
  createSeason,
  createSerie,
  createTeams,
  playGame,
  refreshTableViews,
  refreshViews,
  resetDb,
} from './helpers'

const YEAR = 1985

const pages: Record<string, (group: string) => Promise<unknown>> = {
  start: (group: string) => validateGroup({ data: { group, year: YEAR, women: false } }),
  games: (group: string) => getGames({ data: { group, year: YEAR, women: false } }),
  tables: (group: string) => getTables({ data: { group, year: YEAR, women: false, table: 'all' } }),
  'development and interval': (group: string) =>
    getDevData({ data: { group, year: YEAR, women: false } }),
  stats: (group: string) => getGroupStats({ data: { group, year: YEAR, women: false } }),
  map: (group: string) => getTeamsForGroupMap({ data: { group, year: YEAR, women: false } }),
}

beforeEach(async () => {
  await resetDb()

  const season = await createSeason({ intYear: YEAR })
  const [a, b, c] = await createTeams(['A', 'B', 'C'])
  const mix = await createSerie({ season, group: 'mix', teamIds: [a, b, c] })
  const north = await createSerie({
    season,
    group: 'AllsvNorr',
    teamIds: [a, b],
    parents: [mix],
    hasMix: true,
  })
  await playGame(north, a, b, '3-1')
  await playGame(mix, a, c, '2-0')
  await refreshTableViews()
  await refreshViews('mv_series_stats')
})

test.each(Object.entries(pages))('the mix serie has no %s page of its own', async (_, load) => {
  expect(await callServerFn(() => load('mix'))).toMatchObject({
    status: 404,
    message: expect.stringContaining('Välj en ny i listan'),
  })
})

test.each(Object.entries(pages))('a serie with mix games has its %s page', async (_, load) => {
  expect(await callServerFn(() => load('AllsvNorr'))).toMatchObject({ status: 200 })
})
