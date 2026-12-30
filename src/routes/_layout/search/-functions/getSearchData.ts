import { db } from '@/db'
import {
  competitions,
  games,
  seasons,
  series,
  teamgames,
  teamlogos,
  teamnames,
  teams,
} from '@/db/schema'
import type {
  ParsedSearchRequest,
  SearchParamsFields,
  clientSearchParams,
} from '@/lib/types/search'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import type { zd } from '@/lib/utils/zod'
import dayjs from 'dayjs'
import type { SQL } from 'drizzle-orm'
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lte,
  sql,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { parseSearchRequest } from './parseSearchRequest'
type Data = zd.infer<typeof clientSearchParams>

export async function getSearchData({
  data,
}: {
  data: Data
}) {
  const home = alias(teams, 'home')
  const away = alias(teams, 'away')
  const homeTeamName = alias(teamnames, 'home_teamname')
  const homeLogo = alias(teamlogos, 'home_logo')
  const awayTeamName = alias(teamnames, 'away_teamname')
  const awayLogo = alias(teamlogos, 'away_logo')
  const lastSeason = await db.query.seasons.findFirst({
    columns: { year: true },
    orderBy: (seasonsSchema, { desc: descending }) =>
      descending(seasonsSchema.seasonId),
  })

  const parsedSearchRequest = parseSearchRequest(
    data,
    lastSeason,
  )

  if (parsedSearchRequest.success === false) {
    const paths = parsedSearchRequest.error.issues.flatMap(
      (e) => e.path,
    ) as Array<SearchParamsFields>
    const errorString = parsedSearchRequest.error.issues
      .map((e) => e.message)
      .join(', ')
    return {
      status: 400,
      message: errorString,
      paths: paths,
    } as const
  }

  const searchRequest = parsedSearchRequest.data

  const validatedDates = valiDate(searchRequest.inputDate)

  if (
    typeof validatedDates === 'object' &&
    'message' in validatedDates
  ) {
    return validatedDates
  }

  const whereArray = getWhere(searchRequest, validatedDates)

  const orderArray = getOrder(searchRequest)
  const sortColumn = searchRequest.orderVar

  const cte = db.$with('cte').as(
    db
      .select({
        gameId: teamgames.gameId,
        result: games.result,
        halftimeResult: games.halftimeResult,
        otResult: games.otResult,
        date: games.date,
        qualificationGame: teamgames.qualificationGame,
        goalsScored: teamgames.goalsScored,
        goalsConceded: teamgames.goalsConceded,
        goalDifference: teamgames.goalDifference,
        totalGoals: teamgames.totalGoals,
        women: teamgames.women,
        extraTime: games.extraTime,
        penalties: games.penalties,
      })
      .from(teamgames)
      .leftJoin(games, eq(games.gameId, teamgames.gameId))
      .leftJoin(
        seasons,
        eq(teamgames.seasonId, seasons.seasonId),
      )
      .leftJoin(
        series,
        eq(series.serieId, teamgames.serieId),
      )
      .where(and(...whereArray))
      .orderBy(...orderArray)
      .limit(100),
  )

  const filteredtCte = db
    .$with('filtered_cte')
    .as(
      // Without a chosen team, a game has a row for each side. Keeps the one that
      // comes first in the sorting.
      db
        .with(cte)
        .selectDistinctOn([cte.gameId])
        .from(cte)
        .orderBy(
          cte.gameId,
          searchRequest.order === 'asc'
            ? asc(cte[sortColumn])
            : desc(cte[sortColumn]),
        ),
    )

  const results = await db
    .with(filteredtCte)
    .select({
      gameId: games.gameId as unknown as SQL<number>,
      date: games.date as unknown as SQL<string>,
      seasonId: games.seasonId as unknown as SQL<number>,
      homeTeamId:
        games.homeTeamId as unknown as SQL<number>,
      awayTeamId:
        games.awayTeamId as unknown as SQL<number>,
      women: games.women as unknown as SQL<boolean>,
      result: games.result as unknown as SQL<string | null>,
      otResult: games.otResult as unknown as SQL<
        string | null
      >,
      homeGoal: games.homeGoal as unknown as SQL<number>,
      awayGoal: games.awayGoal as unknown as SQL<number>,
      createdAt: games.createdAt as unknown as SQL<
        string | null
      >,
      updatedAt: games.updatedAt as unknown as SQL<
        string | null
      >,
      halftimeResult:
        games.halftimeResult as unknown as SQL<
          string | null
        >,
      halftimeHomeGoal:
        games.halftimeHomeGoal as unknown as SQL<number>,
      halftimeAwayGoal:
        games.halftimeAwayGoal as unknown as SQL<number>,
      playoff: games.playoff as unknown as SQL<boolean>,
      extraTime: games.extraTime as unknown as SQL<boolean>,
      penalties: games.penalties as unknown as SQL<boolean>,
      mix: games.mix as unknown as SQL<boolean>,
      serieId: games.serieId as unknown as SQL<number>,
      played: games.played as unknown as SQL<boolean>,
      group: series.group as unknown as SQL<string>,
      category: series.category as unknown as SQL<string>,
      serie: {
        serieName:
          series.serieName as unknown as SQL<string>,
      },
      competition: {
        competitionName:
          competitions.competitionName as unknown as SQL<string>,
      },
      goalsScored: filteredtCte.goalsScored,
      goalsConceded: filteredtCte.goalsConceded,
      goalDifference: filteredtCte.goalDifference,
      totalGoals: filteredtCte.totalGoals,
      home: {
        teamId: home.teamId,
        name: homeTeamName.name,
        shortName: homeTeamName.shortName,
        casualName: homeTeamName.casualName,
        logo: {
          logoId: homeLogo.logoId,
          hasDark: homeLogo.hasDark,
        },
      } as unknown as SQL<TeamBaseWithLogo>,
      away: {
        teamId: away.teamId,
        name: awayTeamName.name,
        shortName: awayTeamName.shortName,
        casualName: awayTeamName.casualName,
        logo: {
          logoId: awayLogo.logoId,
          hasDark: awayLogo.hasDark,
        },
      } as unknown as SQL<TeamBaseWithLogo>,
    })
    .from(filteredtCte)
    .leftJoin(games, eq(games.gameId, filteredtCte.gameId))
    .leftJoin(home, eq(games.homeTeamId, home.teamId))
    .leftJoin(away, eq(games.awayTeamId, away.teamId))
    .leftJoin(
      homeTeamName,
      eq(homeTeamName.teamnameId, home.teamnameId),
    )
    .leftJoin(
      homeLogo,
      eq(homeLogo.logoId, homeTeamName.logoId),
    )
    .leftJoin(
      awayTeamName,
      eq(awayTeamName.teamnameId, away.teamnameId),
    )
    .leftJoin(
      awayLogo,
      eq(awayLogo.logoId, awayTeamName.logoId),
    )
    .leftJoin(series, eq(series.serieId, games.serieId))
    .leftJoin(
      competitions,
      eq(competitions.competitionId, series.competitionId),
    )
    .orderBy(...orderArray)
    .limit(searchRequest.limit)

  if (results.length === 0) {
    return {
      status: 404,
      message:
        'Hittade inga matcher som matchade sökningen.',
    } as const
  }

  return results
}

function getWhere(
  searchParams: ParsedSearchRequest,
  validatedDates: Array<SQL<unknown>> | undefined,
) {
  const whereArray: Array<SQL<unknown>> = [
    eq(teamgames.played, true),
    // The parsed first season is the year before, when most seasons begin.
    gte(seasons.intYear, Number(searchParams.startSeason) + 1),
    lte(seasons.intYear, Number(searchParams.endSeason)),
    inArray(series.category, searchParams.categoryArray),
  ]

  if (validatedDates) whereArray.push(...validatedDates)

  if (searchParams.teamId) {
    whereArray.push(
      eq(teamgames.teamId, searchParams.teamId),
    )
  }

  if (searchParams.opponentId) {
    whereArray.push(
      eq(teamgames.opponentId, searchParams.opponentId),
    )
  }

  if (
    searchParams.goalDiff ||
    searchParams.goalDiff === 0
  ) {
    if (searchParams.goalDiffOperator === 'gte') {
      whereArray.push(
        gte(
          teamgames.goalDifference,
          searchParams.goalDiff,
        ),
      )
    }
    if (searchParams.goalDiffOperator === 'lte') {
      whereArray.push(
        lte(
          teamgames.goalDifference,
          searchParams.goalDiff,
        ),
      )
    }

    if (searchParams.goalDiffOperator === 'eq') {
      whereArray.push(
        eq(teamgames.goalDifference, searchParams.goalDiff),
      )
    }
  }

  if (
    searchParams.goalsScored ||
    searchParams.goalsScored === 0
  ) {
    if (searchParams.goalsScoredOperator === 'gte') {
      whereArray.push(
        gte(
          teamgames.goalsScored,
          searchParams.goalsScored,
        ),
      )
    }
    if (searchParams.goalsScoredOperator === 'lte') {
      whereArray.push(
        lte(
          teamgames.goalsScored,
          searchParams.goalsScored,
        ),
      )
    }

    if (searchParams.goalsScoredOperator === 'eq') {
      whereArray.push(
        eq(teamgames.goalsScored, searchParams.goalsScored),
      )
    }
  }

  if (
    searchParams.goalsConceded ||
    searchParams.goalsConceded === 0
  ) {
    if (searchParams.goalsConcededOperator === 'gte') {
      whereArray.push(
        gte(
          teamgames.goalsConceded,
          searchParams.goalsConceded,
        ),
      )
    }
    if (searchParams.goalsConcededOperator === 'lte') {
      whereArray.push(
        lte(
          teamgames.goalsConceded,
          searchParams.goalsConceded,
        ),
      )
    }

    if (searchParams.goalsConcededOperator === 'eq') {
      whereArray.push(
        eq(
          teamgames.goalsConceded,
          searchParams.goalsConceded,
        ),
      )
    }
  }

  if (searchParams.homeGame === 'home') {
    whereArray.push(eq(teamgames.homeGame, true))
  }

  if (searchParams.homeGame === 'away') {
    whereArray.push(eq(teamgames.homeGame, false))
  }

  if (
    searchParams.selectedGender === 'men' &&
    !searchParams.teamId
  ) {
    whereArray.push(eq(teamgames.women, false))
  }

  if (
    searchParams.selectedGender === 'women' &&
    !searchParams.teamId
  ) {
    whereArray.push(eq(teamgames.women, true))
  }

  if (searchParams.gameResult === 'win') {
    whereArray.push(eq(teamgames.win, true))
  }

  if (searchParams.gameResult === 'draw') {
    whereArray.push(eq(teamgames.draw, true))
  }

  if (searchParams.gameResult === 'lost') {
    whereArray.push(eq(teamgames.lost, true))
  }

  if (searchParams.result && searchParams.teamId) {
    const goalsScored = parseInt(
      searchParams.result.split('-')[0],
    )
    const goalsConceded = parseInt(
      searchParams.result.split('-')[1],
    )
    whereArray.push(eq(teamgames.goalsScored, goalsScored))
    whereArray.push(
      eq(teamgames.goalsConceded, goalsConceded),
    )
  } else if (searchParams.result) {
    whereArray.push(eq(games.result, searchParams.result))
  }

  return whereArray
}

function getOrder(searchParams: ParsedSearchRequest) {
  const orderArray = []

  if (searchParams.order === 'asc') {
    orderArray.push(asc(sql`"games"."date"`))
  }

  if (searchParams.order === 'desc') {
    orderArray.push(desc(sql`"games"."date"`))
  }

  if (searchParams.orderVar === 'goalDifference') {
    switch (searchParams.order) {
      case 'asc':
        orderArray.unshift(asc(sql`"goal_difference"`))
        break

      default:
        orderArray.unshift(desc(sql`"goal_difference"`))
        break
    }
  }

  if (searchParams.orderVar === 'goalsScored') {
    switch (searchParams.order) {
      case 'asc':
        orderArray.unshift(asc(sql`"goals_scored"`))
        break

      default:
        orderArray.unshift(desc(sql`"goals_scored"`))
        break
    }
  }

  if (searchParams.orderVar === 'goalsConceded') {
    switch (searchParams.order) {
      case 'asc':
        orderArray.unshift(asc(sql`"goals_conceded"`))
        break

      default:
        orderArray.unshift(desc(sql`"goals_conceded"`))
        break
    }
  }

  if (searchParams.orderVar === 'totalGoals') {
    switch (searchParams.order) {
      case 'asc':
        orderArray.unshift(asc(sql`"total_goals"`))
        break

      default:
        orderArray.unshift(desc(sql`"total_goals"`))
        break
    }
  }

  return orderArray
}

function valiDate(inputDate: string | null | undefined) {
  if (!inputDate) return undefined
  const month = inputDate.split('/')[1]
  const day = inputDate.split('/')[0]
  if (month === '2' && Number(day) > 29) {
    return {
      status: 400,
      message: 'Felaktigt datum: ' + inputDate,
      paths: ['inputDate'] as Array<SearchParamsFields>,
    } as const
  } else if (
    ['4', '6', '9', '11'].includes(month) &&
    Number(day) > 30
  ) {
    return {
      status: 400,
      message: 'Felaktigt datum: ' + inputDate,
      paths: ['inputDate'] as Array<SearchParamsFields>,
    } as const
  }
  const date = '2024-' + month + '-' + day

  if (!dayjs(date, 'YYYY-M-D', true).isValid()) {
    return {
      status: 400,
      message: 'Felaktigt datum: ' + inputDate,
      paths: ['inputDate'] as Array<SearchParamsFields>,
    } as const
  } else {
    return [
      eq(sql`extract(month from teamgames."date")`, month),
      eq(sql`extract(day from teamgames."date")`, day),
    ]
  }
}
