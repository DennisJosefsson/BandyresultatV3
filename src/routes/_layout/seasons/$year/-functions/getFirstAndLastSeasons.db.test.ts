import { beforeEach, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { createSeason, resetDb } from '@tests/db/helpers'
import { getFirstAndLastSeason } from './getFirstAndLastSeasons'

beforeEach(resetDb)

test('finds the first and last season, also for women alone', async () => {
  await createSeason({ intYear: 1907 })
  await createSeason({ intYear: 1973, women: true })
  await createSeason({ intYear: 2026, women: true })
  await createSeason({ intYear: 2027 })

  expect(await callServerFn(() => getFirstAndLastSeason())).toEqual({
    firstSeason: 1907,
    lastSeason: 2027,
    firstWomenSeason: 1973,
    lastWomenSeason: 2026,
  })
})
