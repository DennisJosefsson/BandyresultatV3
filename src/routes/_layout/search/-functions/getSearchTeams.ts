import { db } from '@/db'
import {
  games,
  seasons,
  series,
  teamnames,
  teams,
} from '@/db/schema'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { createServerFn } from '@tanstack/react-start'
import type { SQL } from 'drizzle-orm'
import {
  and,
  asc,
  desc,
  eq,
  inArray,
  lt,
  ne,
  notInArray,
  sql,
} from 'drizzle-orm'

export const getSearchTeams = createServerFn({
  method: 'GET',
})
  .middleware([errorMiddleware])
  .handler(async () => {
    try {
      const [firstDivTeams, allTeams] = await Promise.all([
        db
          .select({
            teamId: teams.teamId,
            name: teamnames.name as unknown as SQL<string>,
            casualName:
              teamnames.casualName as unknown as SQL<string>,
            women: teams.women,
          })
          .from(teams)
          .leftJoin(
            teamnames,
            eq(teams.teamnameId, teamnames.teamnameId),
          )
          .where(
            inArray(
              teams.teamId,
              db
                .selectDistinctOn([games.homeTeamId], {
                  teamId: games.homeTeamId,
                })
                .from(games)
                .leftJoin(
                  series,
                  eq(games.serieId, series.serieId),
                )
                .where(
                  and(
                    lt(series.level, 250),
                    ne(games.homeTeamId, 176),
                    inArray(
                      games.seasonId,
                      db
                        .select({
                          seasonId: seasons.seasonId,
                        })
                        .from(seasons)
                        .orderBy(desc(seasons.seasonId))
                        .limit(2),
                    ),
                  ),
                ),
            ),
          )
          .orderBy(
            asc(
              sql`teamnames.casual_name collate "se-SE-x-icu"`,
            ),
          ),
        db
          .select({
            teamId: teams.teamId,
            name: teamnames.name as unknown as SQL<string>,
            casualName:
              teamnames.casualName as unknown as SQL<string>,
            women: teams.women,
          })
          .from(teams)
          .leftJoin(
            teamnames,
            eq(teams.teamnameId, teamnames.teamnameId),
          )
          .where(
            notInArray(
              teams.teamId,
              db
                .selectDistinctOn([games.homeTeamId], {
                  teamId: games.homeTeamId,
                })
                .from(games)
                .leftJoin(
                  series,
                  eq(games.serieId, series.serieId),
                )
                .where(
                  and(
                    lt(series.level, 250),
                    inArray(
                      games.seasonId,
                      db
                        .select({
                          seasonId: seasons.seasonId,
                        })
                        .from(seasons)
                        .orderBy(desc(seasons.seasonId))
                        .limit(2),
                    ),
                  ),
                ),
            ),
          )
          .orderBy(
            asc(
              sql`teamnames.casual_name collate "se-SE-x-icu"`,
            ),
          ),
      ])

      const teamArray = [
        ...firstDivTeams.map((team) => ({ ...team, isTopDivision: true })),
        ...allTeams.map((team) => ({ ...team, isTopDivision: false })),
      ]

      return teamArray
    } catch (error) {
      catchError(error)
    }
  })
