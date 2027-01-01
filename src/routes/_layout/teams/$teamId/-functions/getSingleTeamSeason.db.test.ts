import { beforeEach, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  addStaticTable,
  createSeason,
  createSerie,
  createTeams,
  refreshViews,
  resetDb,
} from '@tests/db/helpers'
import { teamseasons } from '@/db/schema'
import { db } from '@/db'
import { getSingleTeamSeason } from './getSingleTeamSeason'

beforeEach(resetDb)

const getSeason = async (teamId: number) => {
  await refreshViews(
    'mv_series_tables_v2',
    'mv_team_game_display',
    'mv_team_season_serie_game_arrays',
    'mv_team_season_serie_tables',
  )
  return callServerFn(() => getSingleTeamSeason({ data: { teamId, seasonId: 2024 } }))
}

test('says that the team does not have the season', async () => {
  await createSeason({ intYear: 2024 })
  const [teamId] = await createTeams(['A'])

  expect(await getSeason(teamId)).toMatchObject({
    status: 404,
    message: 'A har inte säsongen 2023/2024 i databasen än.',
  })
})

test('finds the season of a team that has it', async () => {
  const { seasonId } = await createSeason({ intYear: 2024 })
  const [teamId] = await createTeams(['A'])
  await db.insert(teamseasons).values({ teamId, seasonId, women: false })

  expect(await getSeason(teamId)).toMatchObject({
    status: 200,
    seasonYear: '2023/2024',
    meta: {
      url: `https://bandyresultat.se/teams/${teamId}/seasons/2024?women=false`,
    },
  })
})

test('shows a static table also when the team lacks the season', async () => {
  const earlier = await createSeason({ intYear: 2023 })
  const season = await createSeason({ intYear: 2024 })
  const [teamId] = await createTeams(['A'])
  await db.insert(teamseasons).values({ teamId, seasonId: earlier.seasonId, women: false })
  const serie = await createSerie({ season, group: 'A', teamIds: [teamId], hasStatic: true })
  await addStaticTable(serie, [
    { teamId, won: 1, draw: 0, lost: 0, scoredGoals: 3, concededGoals: 1 },
  ])

  const response = await getSeason(teamId)
  if (response?.status !== 200) throw new Error('Missing team season')
  expect(response.seasonResult).toHaveLength(1)
})
