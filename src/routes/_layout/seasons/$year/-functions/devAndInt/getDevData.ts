import { db } from '@/db'
import { games, seasons, series } from '@/db/schema'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import type { Game } from '@/lib/types/game'
import type { Serie } from '@/lib/types/serie'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import { seasonIdCheck } from '@/lib/utils/utils'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, getTableColumns, ne, sql } from 'drizzle-orm'
import { getDevelopmentData } from './devDataFunctions'

type DevDataReturn =
  | {
      status: 200
      tables: Array<{
        date: string
        table: Array<ReturnDevDataTableItem>
      }>
      games: Array<{
        date: string
        games: Array<Omit<Game, 'season'>>
      }>
      serie: Serie
      dates: Array<string>
    }
  | {
      status: 404
      message: string
    }
  | undefined

export const getDevData = createServerFn({ method: 'GET' })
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
    }): Promise<DevDataReturn> => {
      try {
        const seasonYear = seasonIdCheck.parse(year)

        if (year < 1930) {
          return {
            status: 404,
            message:
              'Inga serietabeller för den här säsongen',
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
              eq(seasons.women, women),
              eq(seasons.intYear, year),
              eq(series.group, group),
              // Mix games belong to the series they are played between.
              ne(series.group, 'mix'),
            ),
          )
          .then((res) => {
            if (res.length > 0) return res[0]
            else return undefined
          })

        if (!serie)
          return {
            status: 404,
            message: `Ingen sådan ${women ? 'dam' : 'herr'}serie det här året. Välj en ny i listan.`,
          }

        if (serie.hasStatic) {
          return {
            status: 404,
            message: 'Serien har enbart sluttabell.',
          }
        }

        const hasGames = await db
          .select({ sel: sql`1` })
          .from(games)
          .leftJoin(
            series,
            eq(series.serieId, games.serieId),
          )
          .where(
            and(
              eq(series.serieId, serie.serieId),
              eq(games.played, true),
            ),
          )
          .then((res) => {
            if (res.length === 0) {
              return false
            }
            return true
          })

        if (!hasGames) {
          return {
            status: 404,
            message:
              'Inga matcher har spelats i den här serien.',
          }
        }

        const results = await getDevelopmentData({ serie })

        if (results.dates.length === 0) {
          return {
            status: 404,
            message: 'Inga matcher har spelats.',
          }
        }

        return {
          status: 200,
          ...results,
          serie,
        }
      } catch (error) {
        catchError(error)
      }
    },
  )
