import { db } from '@/db'
import { competitions, seasons, series } from '@/db/schema'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { seasonIdCheck } from '@/lib/utils/utils'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import {
  and,
  asc,
  eq,
  getTableColumns,
  inArray,
  ne,
} from 'drizzle-orm'

type Group = {
  group: string
  name: string
  serieId: number
}

type Meta = {
  url: string
  description: string
  title: string
}

type GroupReturn = Promise<
  | {
      status: 200
      groups: Array<Group>
      cups: Array<typeof competitions.$inferSelect>
      breadCrumb: string
      meta: Meta
    }
  | {
      status: 204 | 404
      message: string
      breadCrumb: string
      meta: Meta
    }
  | undefined
>

export const getGroups = createServerFn({ method: 'GET' })
  .validator(
    zd.object({ year: zd.number(), women: zd.boolean() }),
  )
  .handler(
    async ({ data: { year, women } }): GroupReturn => {
      try {
        const seasonYear = seasonIdCheck.parse(year)
        const breadCrumb = `${seasonYear!}`
        const title = `Bandyresultat - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
        const url = `https://bandyresultat.se/seasons/${year}?women=${women}`
        const description = `Säsongen ${seasonYear} ${women ? 'damer' : 'herrar'}`
        const meta = {
          title,
          url,
          description,
        }

        if (!seasonYear) {
          return {
            status: 404,
            message: 'Säsongen finns inte.',
            breadCrumb,
            meta,
          }
        }

        if (year < 1973 && women) {
          return {
            status: 204,
            message:
              'Damerna har ingen säsong före 1972/1973.',
            breadCrumb,
            meta,
          }
        }

        if (year < 1930) {
          return {
            status: 204,
            message: 'Inga seriematcher före 1930.',
            breadCrumb,
            meta,
          }
        }

        const [groups, cups] = await Promise.all([
          db
            .select({
              group: series.group,
              name: series.serieName,
              serieId: series.serieId,
            })
            .from(series)
            .leftJoin(
              seasons,
              eq(seasons.seasonId, series.seasonId),
            )
            .where(
              and(
                eq(seasons.intYear, year),
                eq(seasons.women, women),
                inArray(series.category, [
                  'regular',
                  'qualification',
                ]),
                ne(series.group, 'mix'),
              ),
            )
            .orderBy(asc(series.level), asc(series.group)),
          db
            .select({ ...getTableColumns(competitions) })
            .from(competitions)
            .leftJoin(
              seasons,
              eq(seasons.seasonId, competitions.seasonId),
            )
            .where(
              and(
                eq(seasons.intYear, year),
                eq(seasons.women, women),
                eq(competitions.isCup, true),
              ),
            )
            .orderBy(asc(competitions.division)),
        ])

        return {
          status: 200,
          groups: groups,
          cups,
          breadCrumb,
          meta,
        }
      } catch (error) {
        catchError(error)
      }
    },
  )
