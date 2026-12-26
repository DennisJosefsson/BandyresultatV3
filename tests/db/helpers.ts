import { sql } from 'drizzle-orm'
import { parseNewGameWithResult } from '@/routes/_layout/dashboard/-functions/dataParsers/parseGameResults'
import {
  competitions,
  county,
  games,
  parentchildseries,
  seasons,
  series,
  tables,
  teamgames,
  teamnames,
  teams,
  teamseries,
} from '@/db/schema'
import { db } from '@/db'
import { inRefreshOrder } from './views'

/** Empties every table and view and restarts the id sequences. */
export const resetDb = async () => {
  const { rows } = await db.execute<{ tablename: string }>(
    sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
  )
  const names = rows.map((row) => `public."${row.tablename}"`).join(', ')
  await db.execute(sql.raw(`TRUNCATE ${names} RESTART IDENTITY CASCADE`))
  await refreshTableViews()
}

export const refreshViews = async (...views: Array<string>) => {
  for (const view of inRefreshOrder(views)) {
    await db.execute(sql.raw(`REFRESH MATERIALIZED VIEW public.${view}`))
  }
}

/** The views behind the league tables and games lists. */
export const refreshTableViews = () => refreshViews('mv_series_games', 'mv_series_tables_v2')

type Season = {
  seasonId: number
  competitionId: number
  intYear: number
  women: boolean
}

export const createSeason = async ({
  intYear,
  women = false,
}: {
  intYear: number
  women?: boolean
}): Promise<Season> => {
  const [{ seasonId }] = await db
    .insert(seasons)
    .values({
      year: `${intYear - 1}/${intYear}`,
      intYear,
      women,
    })
    .returning()
  const [{ competitionId }] = await db
    .insert(competitions)
    .values({
      competitionName: 'Elitserien',
      division: 1,
      seasonId,
      women,
    })
    .returning()

  return { seasonId, competitionId, intYear, women }
}

/** Creates one team per name and returns their ids in the same order. */
export const createTeams = async (
  names: Array<string>,
  { women = false }: { women?: boolean } = {},
): Promise<Array<number>> => {
  await db.insert(county).values({ countyId: 1, name: 'Testlän' }).onConflictDoNothing()

  const teamIds: Array<number> = []
  for (const name of names) {
    const [{ teamnameId }] = await db
      .insert(teamnames)
      .values({
        name,
        casualName: name,
        shortName: name.slice(0, 6),
      })
      .returning()
    const [{ teamId }] = await db
      .insert(teams)
      .values({
        city: name,
        women,
        lat: 60,
        long: 15,
        countyId: 1,
        teamnameId,
      })
      .returning()
    teamIds.push(teamId)
  }
  return teamIds
}

type Serie = { serieId: number; season: Season }

export const createSerie = async ({
  season,
  group,
  teamIds,
  bonusPoints = {},
  parents = [],
  ...columns
}: {
  season: Season
  group: string
  teamIds: Array<number>
  /** Points per team id. */
  bonusPoints?: Record<number, number>
  parents?: Array<Serie>
  allParentGames?: boolean
  hasMix?: boolean
  hasStatic?: boolean
}): Promise<Serie> => {
  const [{ serieId }] = await db
    .insert(series)
    .values({
      group,
      category: 'regular',
      serieName: group,
      seasonId: season.seasonId,
      competitionId: season.competitionId,
      level: 200,
      hasMix: false,
      hasParent: parents.length > 0,
      ...columns,
    })
    .returning()

  if (teamIds.length > 0) {
    await db.insert(teamseries).values(
      teamIds.map((teamId) => ({
        teamId,
        serieId,
        bonusPoints: bonusPoints[teamId],
      })),
    )
  }
  if (parents.length > 0) {
    await db.insert(parentchildseries).values(
      parents.map((parent) => ({
        parentId: parent.serieId,
        childId: serieId,
      })),
    )
  }

  return { serieId, season }
}

/** A finished game in the shape the dashboard sends to the server. */
export const gameInput = (
  { serieId, season }: Serie,
  homeTeamId: number,
  awayTeamId: number,
  result: string,
  overrides: Partial<Parameters<typeof parseNewGameWithResult.parse>[0] & object> = {},
) => ({
  homeTeamId,
  awayTeamId,
  result,
  halftimeResult: '',
  otResult: '',
  date: `${season.intYear}-01-15`,
  seasonId: season.seasonId,
  serieId,
  women: season.women,
  penalties: false,
  extraTime: false,
  playoff: false,
  ...overrides,
})

/** Stores a finished game with both teamgames rows. */
export const playGame = async (...args: Parameters<typeof gameInput>) => {
  const { game, homeTeamTeamGame, awayTeamTeamGame, ...ids } = parseNewGameWithResult.parse(
    gameInput(...args),
  )

  const [{ gameId }] = await db
    .insert(games)
    .values({ ...game, ...ids })
    .returning()
  const shared = {
    gameId,
    serieId: ids.serieId,
    seasonId: ids.seasonId,
    women: game.women,
  }
  const [home, away] = await db
    .insert(teamgames)
    .values([
      { ...homeTeamTeamGame, ...shared },
      { ...awayTeamTeamGame, ...shared },
    ])
    .returning()

  return {
    gameId,
    homeTeamGameId: home.teamGameId,
    awayTeamGameId: away.teamGameId,
  }
}

export const addStaticTable = async (
  { serieId, season }: Serie,
  rows: Array<{
    teamId: number
    won: number
    draw: number
    lost: number
    scoredGoals: number
    concededGoals: number
  }>,
) => {
  await db.insert(tables).values(
    rows.map((row, index) => ({
      ...row,
      serieId,
      seasonId: season.seasonId,
      women: season.women,
      position: index + 1,
      games: row.won + row.draw + row.lost,
      goalDifference: row.scoredGoals - row.concededGoals,
      points: row.won * 2 + row.draw,
    })),
  )
}
