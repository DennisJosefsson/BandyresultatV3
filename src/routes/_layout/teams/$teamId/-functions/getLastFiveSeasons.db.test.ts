import { beforeEach, expect, test } from 'vitest'
import { addStaticTable, createSeason, createSerie, createTeams, resetDb } from '@tests/db/helpers'
import { teamseasons } from '@/db/schema'
import { db } from '@/db'
import { getLastFiveSeasons } from './getLastFiveSeasons'

beforeEach(resetDb)

const createTeamWithTable = async ({ hasStatic }: { hasStatic: boolean }) => {
  const season = await createSeason({ intYear: 2015 })
  const [teamId] = await createTeams(['A'])
  await db.insert(teamseasons).values({ teamId, seasonId: season.seasonId, women: false })
  const serie = await createSerie({ season, group: 'A', teamIds: [teamId], hasStatic })
  await addStaticTable(serie, [
    { teamId, won: 1, draw: 1, lost: 12, scoredGoals: 40, concededGoals: 103 },
  ])
  return teamId
}

test('shows the static table of a serie without games', async () => {
  const teamId = await createTeamWithTable({ hasStatic: true })

  expect(await getLastFiveSeasons({ teamId })).toHaveLength(1)
})

// The rows are left from before the games of the serie were added.
test('ignores static rows when the serie is not static', async () => {
  const teamId = await createTeamWithTable({ hasStatic: false })

  expect(await getLastFiveSeasons({ teamId })).toEqual([])
})
