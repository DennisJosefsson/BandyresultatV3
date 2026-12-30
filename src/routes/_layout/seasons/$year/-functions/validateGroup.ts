import { db } from '@/db'
import { seasons, series } from '@/db/schema'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import type { Meta } from '@/lib/types/meta'
import { seasonIdCheck } from '@/lib/utils/utils'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, getTableColumns, ne } from 'drizzle-orm'

type ValidateGroupReturn =
  | {
      status: 404
      breadCrumb: string
      meta: Meta
      message: string
    }
  | {
      status: 200
      breadCrumb: string
      serieName: string
      hasStatic: boolean
      meta: Meta
    }
  | undefined

export const validateGroup = createServerFn({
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
    }): Promise<ValidateGroupReturn> => {
      try {
        const seasonYear = seasonIdCheck.parse(year)
        if (!seasonYear)
          throw new Error('Säsongen finns inte.')

        const getTitle = (name: string) =>
          `Bandyresultat - ${name} - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
        const url = `https://bandyresultat.se/seasons/${year}/${group}?women=${women}`
        const description = `Serien ${group} ${seasonYear} ${women ? 'damer' : 'herrar'}`
        const meta = {
          title: getTitle('Serie'),
          url,
          description,
        }

        const serie = await db
          .select({
            ...getTableColumns(series),
          })
          .from(series)
          .leftJoin(
            seasons,
            eq(seasons.seasonId, series.seasonId),
          )
          .where(
            and(
              eq(series.group, group),
              // Mix games belong to the series they are played between.
              ne(series.group, 'mix'),
              eq(seasons.women, women),
              eq(seasons.intYear, year),
            ),
          )
          .then((res) => {
            if (res.length > 0) return res[0]
            else return undefined
          })

        if (!serie)
          return {
            status: 404,
            breadCrumb: 'Serie',
            meta,
            message: `Ingen ${women ? 'dam' : 'herr'}serie med detta namn ${seasonYear}. Välj en ny i listan.`,
          }
        return {
          status: 200,
          breadCrumb: serie.serieName,
          serieName: serie.serieName,
          hasStatic: Boolean(serie.hasStatic),
          meta: {
            ...meta,
            title: getTitle(serie.serieName),
            description: `Serien ${serie.serieName} ${seasonYear} ${women ? 'damer' : 'herrar'}`,
          },
        }
      } catch (error) {
        catchError(error)
      }
    },
  )
