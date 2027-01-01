import { db } from '@/db'
import { catchError } from '@/lib/middlewares/errors/catchError'
import CompareRequestError from '@/lib/middlewares/errors/CompareRequestError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import type { BreadcrumbLabel } from '@/components/Header/Breadcrumb'
import type { Meta } from '@/lib/types/meta'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import { ZodError } from 'zod'

const defaultBreadCrumb: BreadcrumbLabel = {
  label: 'Inbördes möten',
  shortLabel: 'Möten',
}

type CompareReturn =
  | {
      status: 404
      meta: Meta
      breadCrumb: BreadcrumbLabel
      message: string
    }
  | {
      status: 400
      meta: Meta
      breadCrumb: BreadcrumbLabel
      message: string
    }
  | {
      status: 200
      meta: Meta
      breadCrumb: BreadcrumbLabel
    }
  | undefined

export const getCompareMeta = createServerFn({
  method: 'POST',
})
  .validator(
    zd.object({
      teamArray: zd
        .array(zd.number().int().positive())
        .optional(),

      women: zd.boolean(),
    }),
  )
  .middleware([errorMiddleware])
  .handler(async ({ data }): Promise<CompareReturn> => {
    try {
      const { teamArray, women } = data

      const array = zd
        .array(
          zd
            .int('Lag-id måste vara heltal.')
            .positive(
              'Lag-id ska vara ett positivt nummer.',
            )
            .max(10000, 'Lag-id för stort.'),
          'Fel antal lag, exakt två lag ska vara valda.',
        )
        .length(
          2,
          'Fel antal lag, exakt två lag ska vara valda.',
        )
        .parse(teamArray)

      const compareHomeTeam =
        await db.query.teams.findFirst({
          where: (teams, { and, eq, ne }) =>
            and(
              eq(teams.teamId, array[0]),
              ne(teams.teamId, 176),
            ),
          with: {
            teamname: { with: { logo: true } },
          },
        })

      if (!compareHomeTeam) {
        const item = array.at(-1)
        const newTeamArray =
          item === undefined ? [] : [item]
        throw new CompareRequestError({
          message: 'Hemmalaget finns inte i databasen.',
          code: 404,
          teamArray: newTeamArray,
        })
      }

      const compareAwayTeam =
        await db.query.teams.findFirst({
          where: (teams, { and, eq, ne }) =>
            and(
              eq(teams.teamId, array[1]),
              ne(teams.teamId, 176),
            ),
          with: {
            teamname: { with: { logo: true } },
          },
        })

      if (!compareAwayTeam) {
        const item = array.at(0)
        const newTeamArray =
          item === undefined ? [] : [item]
        throw new CompareRequestError({
          message: 'Bortalaget finns inte i databasen.',
          code: 404,
          teamArray: newTeamArray,
        })
      }

      const names = `${compareHomeTeam.teamname.name} - ${compareAwayTeam.teamname.name}`
      const breadCrumb = {
        label: names,
        shortLabel: `${compareHomeTeam.teamname.shortName} - ${compareAwayTeam.teamname.shortName}`,
      }
      const title = `Bandyresultat - Inbördes möten: ${names}`
      const description = `Möten mellan ${compareHomeTeam.teamname.name} och ${compareAwayTeam.teamname.name}`
      const url = `https://bandyresultat.se/teams/compare?women=${women}&teamArray=[${compareHomeTeam.teamId},${compareAwayTeam.teamId}]`

      return {
        breadCrumb,
        meta: { description, url, title },
        status: 200,
      }
    } catch (error) {
      if (error instanceof ZodError) {
        const title = `Bandyresultat - Inbördes möten`
        const description = ``
        const url = `https://bandyresultat.se/teams?women=${data.women}`
        const errorString = error.issues
          .map((issue) => issue.message)
          .join(',')
        return {
          message: errorString,
          breadCrumb: defaultBreadCrumb,
          meta: { title, description, url },
          status: 400,
        }
      } else if (error instanceof CompareRequestError) {
        const title = `Bandyresultat - ${error.breadCrumb ?? 'Inbördes möten'}`
        const description = error.message
        const url =
          error.url ??
          `https://bandyresultat.se/teams?women=${data.women}`
        const errorString = error.message
        const status = error.statusCode
        return {
          message: errorString,
          breadCrumb: defaultBreadCrumb,
          meta: { title, description, url },
          status,
        }
      }
      {
        catchError(error)
      }
    }
  })
