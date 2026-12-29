import { db } from '@/db'
import {
  county,
  municipality,
  seasons,
  series,
  teamlogos,
  teamnames,
  teams,
  teamseasons,
  teamseries,
} from '@/db/schema'
import { coalesce } from '@/lib/drizzleHelpers/coalesce'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import type { County } from '@/lib/types/county'
import type { Municipality } from '@/lib/types/municipality'
import type { Team } from '@/lib/types/team'
import { seasonIdCheck } from '@/lib/utils/utils'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import type { SQL } from 'drizzle-orm'
import {
  and,
  eq,
  getTableColumns,
  inArray,
} from 'drizzle-orm'
import {
  teamseasonLogo,
  teamseasonName,
} from '../libs/aliases'

type TeamsForGroupMapReturn =
  | {
      status: 404
      message: string
    }
  | {
      status: 200
      teams: Array<{
        team: Team
        county: County
        municipality: Municipality
      }>
    }
  | undefined

export const getTeamsForGroupMap = createServerFn({
  method: 'GET',
})
  .middleware([errorMiddleware])
  .validator(
    zd.object({
      group: zd.string(),
      year: zd.int(),
      women: zd.boolean(),
    }),
  )
  .handler(
    async ({
      data: { group, year, women },
    }): Promise<TeamsForGroupMapReturn> => {
      try {
        const seasonYear = seasonIdCheck.parse(year)
        if (year < 1930) {
          return {
            status: 404,
            message: `Enbart slutspelsmatcher ${seasonYear}, kartan finns under slutspel.`,
          }
        }

        if (year < 1973 && women) {
          return {
            status: 404,
            message:
              'Damernas första säsong var 1972/1973.',
          }
        }

        if (!seasonYear) {
          return {
            status: 404,
            message: 'Säsongen finns inte.',
          }
        }

        // Mix games belong to the series they are played between.
        if (group === 'mix') {
          return {
            status: 404,
            message: `Ingen ${women ? 'dam' : 'herr'}serie med detta namn det här året. Välj en ny i listan.`,
          }
        }

        const teamArray = await db
          .select({
            team: {
              ...getTableColumns(teams),
              teamname: {
                teamId: teamseries.teamId,
                name: coalesce(
                  teamseasonName.name,
                  teamnames.name,
                ),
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
              },
            } as unknown as SQL<Team>,

            county: getTableColumns(
              county,
            ) as unknown as SQL<County>,
            municipality: getTableColumns(
              municipality,
            ) as unknown as SQL<Municipality>,
          })
          .from(teamseries)
          .leftJoin(
            teams,
            eq(teams.teamId, teamseries.teamId),
          )
          .leftJoin(
            teamseasons,
            and(
              eq(teamseasons.teamId, teamseries.teamId),
              eq(
                teamseasons.seasonId,
                db
                  .select({ seasonId: seasons.seasonId })
                  .from(seasons)
                  .where(
                    and(
                      eq(seasons.intYear, year),
                      eq(seasons.women, women),
                    ),
                  ),
              ),
            ),
          )
          .leftJoin(
            teamnames,
            eq(teamnames.teamnameId, teams.teamnameId),
          )
          .leftJoin(
            teamseasonName,
            eq(
              teamseasons.teamnameId,
              teamseasonName.teamnameId,
            ),
          )
          .leftJoin(
            teamlogos,
            eq(teamlogos.logoId, teamnames.logoId),
          )
          .leftJoin(
            teamseasonLogo,
            eq(
              teamseasonLogo.logoId,
              teamseasonName.logoId,
            ),
          )
          .leftJoin(
            municipality,
            eq(
              teams.municipalityId,
              municipality.municipalityId,
            ),
          )
          .leftJoin(
            county,
            eq(teams.countyId, county.countyId),
          )
          .where(
            inArray(
              teamseries.serieId,
              db
                .select({
                  serieId: series.serieId,
                })
                .from(series)
                .leftJoin(
                  seasons,
                  eq(seasons.seasonId, series.seasonId),
                )
                .where(
                  and(
                    eq(seasons.women, women),
                    eq(seasons.intYear, year),
                    eq(series.group, group),
                  ),
                ),
            ),
          )

        return {
          status: 200,
          teams: teamArray,
        }
      } catch (error) {
        catchError(error)
      }
    },
  )
