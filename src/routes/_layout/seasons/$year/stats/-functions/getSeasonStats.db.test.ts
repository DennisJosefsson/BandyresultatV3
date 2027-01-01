import { beforeEach, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { refreshViews, resetDb } from '@tests/db/helpers'
import { getSeasonStats } from './getSeasonStats'
import { getPlayoffStats } from '../../-functions/playoff/getPlayoffStats'

beforeEach(async () => {
  await resetDb()
  await refreshViews('mv_season_stats', 'mv_playoff_stats')
})

// A new season has no row until the views have been refreshed.
test('has no statistics for a season that is not in the view', async () => {
  expect(
    await callServerFn(() => getSeasonStats({ data: { intYear: 2024, women: false } })),
  ).toMatchObject({ status: 404, message: 'Ingen statistik för säsongen.' })
})

test('has no playoff statistics for a season that is not in the view', async () => {
  expect(
    await callServerFn(() => getPlayoffStats({ data: { year: 2024, women: false } })),
  ).toMatchObject({ status: 404, message: 'Ingen statistik för slutspelet.' })
})
