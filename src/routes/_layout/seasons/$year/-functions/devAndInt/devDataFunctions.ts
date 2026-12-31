import { db } from '@/db'
import {
  games,
  parentchildseries,
  series,
  teamgames,
  teamlogos,
  teamnames,
  teams,
  teamseasons,
  teamseries,
} from '@/db/schema'
import { coalesce } from '@/lib/drizzleHelpers/coalesce'
import type { Game } from '@/lib/types/game'
import type {
  DevDataTableItem,
  ReturnDevDataTableItem,
} from '@/lib/types/table'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import type { SQL } from 'drizzle-orm'
import {
  and,
  asc,
  count,
  eq,
  getTableColumns,
  inArray,
  or,
  sql,
  sum,
} from 'drizzle-orm'
import { unionAll } from 'drizzle-orm/pg-core'
import {
  away,
  awayLogo,
  awayTeamName,
  awayTeamSeason,
  awayTeamSeasonLogo,
  awayTeamSeasonName,
  home,
  homeLogo,
  homeTeamName,
  homeTeamSeason,
  homeTeamSeasonLogo,
  homeTeamSeasonName,
  teamseasonLogo,
  teamseasonName,
} from '../libs/aliases'

type FunctionProps = {
  serie: typeof series.$inferSelect
}

export const getDevelopmentData = async ({
  serie,
}: FunctionProps) => {
  const teamArray = await db
    .select({
      teamId: teamseries.teamId,
    })
    .from(teamseries)
    .where(eq(teamseries.serieId, serie.serieId))
    .then((res) => res.map((item) => item.teamId))

  const startTable =
    serie.hasParent && !serie.hasMix
      ? db.$with('start_table').as(
          db
            .select({
              date: sql`1900-01-01`
                .mapWith(String)
                .as('date'),
              teamId: teamgames.teamId,
              position: sql`0`
                .mapWith(Number)
                .as('position'),
              totalGames: count(teamgames.teamGameId).as(
                'total_games',
              ),
              totalPoints: sum(teamgames.points)
                .mapWith(Number)
                .as('total_points'),
              totalGoalsScored: sum(teamgames.goalsScored)
                .mapWith(Number)
                .as(
                  'total_goals_scored',
                ) as unknown as SQL<number>,
              totalGoalsConceded: sum(
                teamgames.goalsConceded,
              )
                .mapWith(Number)
                .as(
                  'total_goals_conceded',
                ) as unknown as SQL<number>,
              totalGoalDifference: sum(
                teamgames.goalDifference,
              )
                .mapWith(Number)
                .as(
                  'total_goal_difference',
                ) as unknown as SQL<number>,
              totalWins:
                sql<number>`cast(count(*) filter (where win) as int)`.as(
                  'total_wins',
                ),
              totalDraws:
                sql<number>`cast(count(*) filter (where draw) as int)`.as(
                  'total_draws',
                ),
              totalLost:
                sql<number>`cast(count(*) filter (where lost) as int)`.as(
                  'total_lost',
                ),
            })
            .from(teamgames)
            .where(
              and(
                inArray(teamgames.teamId, teamArray),
                serie.allParentGames
                  ? undefined
                  : inArray(
                      teamgames.opponentId,
                      teamArray,
                    ),
                inArray(
                  teamgames.serieId,
                  db
                    .select({
                      parentId: parentchildseries.parentId,
                    })
                    .from(parentchildseries)
                    .where(
                      eq(
                        parentchildseries.childId,
                        serie.serieId,
                      ),
                    ),
                ),
                eq(teamgames.played, true),
              ),
            )
            .groupBy(teamgames.teamId),
        )
      : db.$with('start_table').as(
          db
            .selectDistinctOn([teamgames.teamId], {
              date: sql`1900-01-01`
                .mapWith(String)
                .as('date'),
              teamId: teamgames.teamId,
              position: sql`0`
                .mapWith(Number)
                .as('position'),
              totalGames: sql`0`
                .mapWith(Number)
                .as('total_games'),
              totalPoints:
                sql<number>`case when teamseries.bonus_points is null then 0 else teamseries.bonus_points end`
                  .mapWith(Number)
                  .as('total_points'),
              totalGoalsScored: sql`0`
                .mapWith(Number)
                .as('total_goals_scored'),
              totalGoalsConceded: sql`0`
                .mapWith(Number)
                .as('total_goals_conceded'),
              totalGoalDifference: sql`0`
                .mapWith(Number)
                .as('total_goal_difference'),
              totalWins: sql`0`
                .mapWith(Number)
                .as('total_wins'),
              totalDraws: sql`0`
                .mapWith(Number)
                .as('total_draws'),
              totalLost: sql`0`
                .mapWith(Number)
                .as('total_lost'),
            })
            .from(teamgames)
            .leftJoin(
              teamseries,
              and(
                eq(teamgames.teamId, teamseries.teamId),
                eq(teamgames.serieId, teamseries.serieId),
              ),
            )
            .where(
              and(
                inArray(teamgames.teamId, teamArray),
                eq(teamgames.serieId, serie.serieId),
              ),
            ),
        )

  const seriesGames = db.$with('series_games').as(
    db
      .select({ ...getTableColumns(teamgames) })
      .from(teamgames)
      .leftJoin(
        series,
        eq(series.serieId, teamgames.serieId),
      )
      .where(
        and(
          eq(teamgames.played, true),
          serie.hasMix
            ? inArray(series.group, [serie.group, 'mix'])
            : eq(series.group, serie.group),
          serie.hasMix
            ? inArray(teamgames.teamId, teamArray)
            : undefined,
          eq(teamgames.seasonId, serie.seasonId),
        ),
      )

      .orderBy(asc(teamgames.date)),
  )

  const cte = db.$with('cte').as(
    db
      .with(seriesGames, startTable)
      .select({
        date: seriesGames.date,
        teamId: seriesGames.teamId,
        position: sql`0`.mapWith(Number).as('position'),
        totalGames:
          sql<number>`row_number() over (partition by series_games.team order by series_games."date" asc nulls first) + start_table.total_games`
            .mapWith(Number)
            .as('total_games'),
        totalWins:
          sql<number>`sum(case when series_games.win = true then 1 else 0 end) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_wins`
            .mapWith(Number)
            .as('total_wins'),
        totalDraws:
          sql<number>`sum(case when series_games.draw = true then 1 else 0 end) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_draws`
            .mapWith(Number)
            .as('total_draws'),
        totalLost:
          sql<number>`sum(case when series_games.lost = true then 1 else 0 end) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_lost`
            .mapWith(Number)
            .as('total_lost'),
        totalGoalsScored:
          sql<number>`sum(series_games.goals_scored) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_goals_scored`
            .mapWith(Number)
            .as('total_goals_scored'),
        totalGoalsConceded:
          sql<number>`sum(series_games.goals_conceded) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_goals_conceded`
            .mapWith(Number)
            .as('total_goals_conceded'),
        totalGoalDifference:
          sql<number>`sum(series_games.goal_difference) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_goal_difference`
            .mapWith(Number)
            .as('total_goal_difference'),
        totalPoints:
          sql<number>`sum(series_games.points) over (partition by series_games.team order by series_games."date" asc nulls first rows between unbounded preceding and current row) + start_table.total_points`
            .mapWith(Number)
            .as('total_points'),
      })
      .from(seriesGames)
      .leftJoin(
        startTable,
        eq(startTable.teamId, seriesGames.teamId),
      ),
  )

  const tableArray = await db
    .with(cte)
    .select({
      date: cte.date,
      teamId: cte.teamId,
      position: cte.position,
      totalGames: cte.totalGames,
      totalWins: cte.totalWins,
      totalDraws: cte.totalDraws,
      totalLost: cte.totalLost,
      totalGoalsScored: cte.totalGoalsScored,
      totalGoalsConceded: cte.totalGoalsConceded,
      totalGoalDifference: cte.totalGoalDifference,
      totalPoints: cte.totalPoints,
      team: {
        teamId: teams.teamId,
        name: coalesce(teamseasonName.name, teamnames.name),
        shortName: coalesce(
          teamseasonName.shortName,
          teamnames.shortName,
        ),
        casualName: coalesce(
          teamseasonName.casualName,
          teamnames.casualName,
        ),
        logo: {
          logoId: coalesce(
            teamseasonLogo.logoId,
            teamlogos.logoId,
          ),
          hasDark: coalesce(
            teamseasonLogo.hasDark,
            teamlogos.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
    })
    .from(cte)
    .leftJoin(teams, eq(teams.teamId, cte.teamId))
    .leftJoin(
      teamseasons,
      and(
        eq(teamseasons.teamId, teams.teamId),
        eq(teamseasons.seasonId, serie.seasonId),
      ),
    )
    .leftJoin(
      teamnames,
      eq(teamnames.teamnameId, teams.teamnameId),
    )
    .leftJoin(
      teamseasonName,
      eq(teamseasonName.teamnameId, teamseasons.teamnameId),
    )
    .leftJoin(
      teamlogos,
      eq(teamlogos.logoId, teamnames.logoId),
    )
    .leftJoin(
      teamseasonLogo,
      eq(teamseasonLogo.logoId, teamseasonName.logoId),
    )
    .orderBy(asc(cte.date), asc(cte.teamId))

  const start = await db
    .with(startTable)
    .select({
      date: startTable.date,
      teamId: startTable.teamId,
      position: startTable.position,
      totalGames: startTable.totalGames,
      totalWins: startTable.totalWins,
      totalDraws: startTable.totalDraws,
      totalLost: startTable.totalLost,
      totalGoalsScored: startTable.totalGoalsScored,
      totalGoalsConceded: startTable.totalGoalsConceded,
      totalGoalDifference: startTable.totalGoalDifference,
      totalPoints: startTable.totalPoints,
      team: {
        teamId: teams.teamId,
        name: coalesce(teamseasonName.name, teamnames.name),
        shortName: coalesce(
          teamseasonName.shortName,
          teamnames.shortName,
        ),
        casualName: coalesce(
          teamseasonName.casualName,
          teamnames.casualName,
        ),
        logo: {
          logoId: coalesce(
            teamseasonLogo.logoId,
            teamlogos.logoId,
          ),
          hasDark: coalesce(
            teamseasonLogo.hasDark,
            teamlogos.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
    })
    .from(startTable)
    .leftJoin(teams, eq(teams.teamId, startTable.teamId))
    .leftJoin(
      teamseasons,
      and(
        eq(teamseasons.teamId, teams.teamId),
        eq(teamseasons.seasonId, serie.seasonId),
      ),
    )
    .leftJoin(
      teamnames,
      eq(teamnames.teamnameId, teams.teamnameId),
    )
    .leftJoin(
      teamseasonName,
      eq(teamseasonName.teamnameId, teamseasons.teamnameId),
    )
    .leftJoin(
      teamlogos,
      eq(teamlogos.logoId, teamnames.logoId),
    )
    .leftJoin(
      teamseasonLogo,
      eq(teamseasonLogo.logoId, teamseasonName.logoId),
    )
  const gameDates = await db
    .with(seriesGames)
    .selectDistinctOn([seriesGames.date], {
      date: seriesGames.date,
    })
    .from(seriesGames)
    .orderBy(asc(seriesGames.date))
    .then((arr) => arr.map((d) => d.date))

  const mainGameArray = db
    .select({
      ...getTableColumns(games),
      group: series.group as unknown as SQL<string>,
      category: series.category as unknown as SQL<string>,
      home: {
        teamId: home.teamId,
        name: coalesce(
          homeTeamSeasonName.name,
          homeTeamName.name,
        ),
        shortName: coalesce(
          homeTeamSeasonName.shortName,
          homeTeamName.shortName,
        ),
        casualName: coalesce(
          homeTeamSeasonName.casualName,
          homeTeamName.casualName,
        ),
        logo: {
          logoId: coalesce(
            homeTeamSeasonLogo.logoId,
            homeLogo.logoId,
          ),
          hasDark: coalesce(
            homeTeamSeasonLogo.hasDark,
            homeLogo.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
      away: {
        teamId: away.teamId,
        name: coalesce(
          awayTeamSeasonName.name,
          awayTeamName.name,
        ),
        shortName: coalesce(
          awayTeamSeasonName.shortName,
          awayTeamName.shortName,
        ),
        casualName: coalesce(
          awayTeamSeasonName.casualName,
          awayTeamName.casualName,
        ),
        logo: {
          logoId: coalesce(
            awayTeamSeasonLogo.logoId,
            awayLogo.logoId,
          ),
          hasDark: coalesce(
            awayTeamSeasonLogo.hasDark,
            awayLogo.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
    })
    .from(games)
    .leftJoin(home, eq(games.homeTeamId, home.teamId))
    .leftJoin(away, eq(games.awayTeamId, away.teamId))
    .leftJoin(
      homeTeamSeason,
      and(
        eq(homeTeamSeason.seasonId, games.seasonId),
        eq(homeTeamSeason.teamId, games.homeTeamId),
      ),
    )
    .leftJoin(
      awayTeamSeason,
      and(
        eq(awayTeamSeason.seasonId, games.seasonId),
        eq(awayTeamSeason.teamId, games.awayTeamId),
      ),
    )
    .leftJoin(
      homeTeamName,
      eq(home.teamnameId, homeTeamName.teamnameId),
    )
    .leftJoin(
      awayTeamName,
      eq(away.teamnameId, awayTeamName.teamnameId),
    )
    .leftJoin(
      homeTeamSeasonName,
      eq(
        homeTeamSeason.teamnameId,
        homeTeamSeasonName.teamnameId,
      ),
    )
    .leftJoin(
      awayTeamSeasonName,
      eq(
        awayTeamSeason.teamnameId,
        awayTeamSeasonName.teamnameId,
      ),
    )
    .leftJoin(
      homeLogo,
      eq(homeTeamName.logoId, homeLogo.logoId),
    )
    .leftJoin(
      awayLogo,
      eq(awayTeamName.logoId, awayLogo.logoId),
    )
    .leftJoin(
      homeTeamSeasonLogo,
      eq(
        homeTeamSeasonName.logoId,
        homeTeamSeasonLogo.logoId,
      ),
    )
    .leftJoin(
      awayTeamSeasonLogo,
      eq(
        awayTeamSeasonName.logoId,
        awayTeamSeasonLogo.logoId,
      ),
    )
    .leftJoin(series, eq(series.serieId, games.serieId))
    .where(
      and(
        eq(series.group, serie.group),
        eq(games.seasonId, serie.seasonId),
        eq(games.played, true),
        or(
          inArray(games.homeTeamId, teamArray),
          inArray(games.awayTeamId, teamArray),
        ),
      ),
    )

  const mixGames = db
    .select({
      ...getTableColumns(games),
      group: series.group as unknown as SQL<string>,
      category: series.category as unknown as SQL<string>,
      home: {
        teamId: home.teamId,
        name: coalesce(
          homeTeamSeasonName.name,
          homeTeamName.name,
        ),
        shortName: coalesce(
          homeTeamSeasonName.shortName,
          homeTeamName.shortName,
        ),
        casualName: coalesce(
          homeTeamSeasonName.casualName,
          homeTeamName.casualName,
        ),
        logo: {
          logoId: coalesce(
            homeTeamSeasonLogo.logoId,
            homeLogo.logoId,
          ),
          hasDark: coalesce(
            homeTeamSeasonLogo.hasDark,
            homeLogo.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
      away: {
        teamId: away.teamId,
        name: coalesce(
          awayTeamSeasonName.name,
          awayTeamName.name,
        ),
        shortName: coalesce(
          awayTeamSeasonName.shortName,
          awayTeamName.shortName,
        ),
        casualName: coalesce(
          awayTeamSeasonName.casualName,
          awayTeamName.casualName,
        ),
        logo: {
          logoId: coalesce(
            awayTeamSeasonLogo.logoId,
            awayLogo.logoId,
          ),
          hasDark: coalesce(
            awayTeamSeasonLogo.hasDark,
            awayLogo.hasDark,
          ),
        },
      } as unknown as SQL<TeamBaseWithLogo>,
    })
    .from(games)
    .leftJoin(home, eq(games.homeTeamId, home.teamId))
    .leftJoin(away, eq(games.awayTeamId, away.teamId))
    .leftJoin(
      homeTeamSeason,
      and(
        eq(homeTeamSeason.seasonId, games.seasonId),
        eq(homeTeamSeason.teamId, games.homeTeamId),
      ),
    )
    .leftJoin(
      awayTeamSeason,
      and(
        eq(awayTeamSeason.seasonId, games.seasonId),
        eq(awayTeamSeason.teamId, games.awayTeamId),
      ),
    )
    .leftJoin(
      homeTeamName,
      eq(home.teamnameId, homeTeamName.teamnameId),
    )
    .leftJoin(
      awayTeamName,
      eq(away.teamnameId, awayTeamName.teamnameId),
    )
    .leftJoin(
      homeTeamSeasonName,
      eq(
        homeTeamSeason.teamnameId,
        homeTeamSeasonName.teamnameId,
      ),
    )
    .leftJoin(
      awayTeamSeasonName,
      eq(
        awayTeamSeason.teamnameId,
        awayTeamSeasonName.teamnameId,
      ),
    )
    .leftJoin(
      homeLogo,
      eq(homeTeamName.logoId, homeLogo.logoId),
    )
    .leftJoin(
      awayLogo,
      eq(awayTeamName.logoId, awayLogo.logoId),
    )
    .leftJoin(
      homeTeamSeasonLogo,
      eq(
        homeTeamSeasonName.logoId,
        homeTeamSeasonLogo.logoId,
      ),
    )
    .leftJoin(
      awayTeamSeasonLogo,
      eq(
        awayTeamSeasonName.logoId,
        awayTeamSeasonLogo.logoId,
      ),
    )
    .leftJoin(series, eq(series.serieId, games.serieId))
    .where(
      and(
        eq(series.group, 'mix'),
        eq(games.seasonId, serie.seasonId),
        eq(games.played, true),
        or(
          inArray(games.homeTeamId, teamArray),
          inArray(games.awayTeamId, teamArray),
        ),
      ),
    )

  const gameArray = serie.hasMix
    ? await unionAll(mainGameArray, mixGames).orderBy(
        asc(games.date),
      )
    : await mainGameArray.orderBy(asc(games.date))

  const sortedGames = sortGames({ gameArray })

  // const dates = gameDates.map((d) => parseDateItem(d))

  const firstDate = new Date(gameDates[0])

  const startDate = new Date(firstDate)
  startDate.setDate(startDate.getDate() - 1)

  const firstDateItem = new Intl.DateTimeFormat(
    'sv-SE',
  ).format(startDate)

  const sortedTables = tableSorting({
    startTable: start,
    tableArray,
    dateArray: gameDates,
    firstDateItem,
  })

  const updatedGames = sortedGames.toSpliced(0, 0, {
    date: firstDateItem,
    games: [],
  })

  const updatedDates = gameDates.toSpliced(
    0,
    0,
    firstDateItem,
  )

  return {
    games: updatedGames,
    tables: sortedTables,
    dates: updatedDates,
  }
}

type GameDates = Array<string>

type TableSortingProps = {
  startTable: Array<DevDataTableItem>
  tableArray: Array<DevDataTableItem>
  dateArray: GameDates
  firstDateItem: string
}

type IntReturnType = {
  date: string
  table: Array<DevDataTableItem>
}

type ReturnType = {
  date: string
  table: Array<ReturnDevDataTableItem>
}

function tableSorting({
  startTable,
  tableArray,
  dateArray,
  firstDateItem,
}: TableSortingProps): Array<ReturnType> {
  const returnArray: Array<IntReturnType> = []
  const currTable = new Map<string, DevDataTableItem>()
  startTable.forEach((item) => {
    currTable.set(item.teamId.toString(), {
      ...item,
      date: firstDateItem,
    })
  })

  const firstTable = Array.from(currTable.values())
    .sort((teamA, teamB) => {
      if (teamA.totalPoints === teamB.totalPoints) {
        if (
          teamB.totalGoalDifference ===
          teamA.totalGoalDifference
        ) {
          if (
            teamA.totalGoalsScored ===
            teamB.totalGoalsScored
          ) {
            return teamA.team.casualName.localeCompare(
              teamB.team.casualName,
              'sv',
            )
          }

          return (
            teamB.totalGoalsScored - teamA.totalGoalsScored
          )
        }
        return (
          teamB.totalGoalDifference -
          teamA.totalGoalDifference
        )
      }
      return teamB.totalPoints - teamA.totalPoints
    })
    .map((team, index) => {
      return {
        ...team,
        position: index + 1,
      }
    })

  returnArray.push({
    date: firstDateItem,
    table: firstTable,
  })

  dateArray.forEach((date) => {
    tableArray
      .filter((item) => item.date === date)
      .forEach((tbl) => {
        currTable.set(tbl.teamId.toString(), tbl)
      })

    const newTable = Array.from(currTable.values())
      .sort((teamA, teamB) => {
        if (teamA.totalPoints === teamB.totalPoints) {
          if (
            teamB.totalGoalDifference ===
            teamA.totalGoalDifference
          ) {
            if (
              teamA.totalGoalsScored ===
              teamB.totalGoalsScored
            ) {
              return teamA.team.casualName.localeCompare(
                teamB.team.casualName,
                'sv',
              )
            }

            return (
              teamB.totalGoalsScored -
              teamA.totalGoalsScored
            )
          }
          return (
            teamB.totalGoalDifference -
            teamA.totalGoalDifference
          )
        }
        return teamB.totalPoints - teamA.totalPoints
      })
      .map((team, index) => {
        return {
          ...team,
          position: index + 1,
        }
      })

    returnArray.push({ date, table: newTable })
  })

  return returnArray.map((date, index, array) => {
    if (index === 0)
      return {
        date: date.date,
        table: date.table.map((tbl) => ({
          ...tbl,
          arrowDirection: null,
        })),
      }
    return {
      date: date.date,
      table: date.table.map((tbl) => {
        const prevPosObject = array[index - 1].table.find(
          (team) => team.teamId === tbl.teamId,
        )
        const currPosObject = array[index].table.find(
          (team) => team.teamId === tbl.teamId,
        )
        if (!prevPosObject || !currPosObject) {
          throw new Error('Missing position objects')
        }
        const prevPos = prevPosObject.position
        const currPos = currPosObject.position
        if (prevPos === currPos) {
          return { ...tbl, arrowDirection: null }
        } else if (prevPos < currPos) {
          return { ...tbl, arrowDirection: 'down' }
        }
        return { ...tbl, arrowDirection: 'up' }
      }),
    }
  })
}

type SortGamesProps = {
  gameArray: Array<Omit<Game, 'season'>>
}

type SortedDates = {
  [key: string]: Array<Omit<Game, 'season'>>
}

function sortGames({ gameArray }: SortGamesProps) {
  const sortDates = gameArray.reduce((dates, game) => {
    if (!dates[game.date]) {
      dates[game.date] = []
    }
    dates[game.date].push(game)
    return dates
  }, {} as SortedDates)

  const sortedGameDates = Object.keys(sortDates).map(
    (date) => {
      return {
        date,
        games: sortDates[date],
      }
    },
  )

  return sortedGameDates
}

// function parseDateItem(dateItem: string) {
//   const dateArray = dateItem.split('-')
//   dateArray.shift()
//   return dateArray
//     .reverse()
//     .map((n) => parseInt(n))
//     .join('/')
// }
