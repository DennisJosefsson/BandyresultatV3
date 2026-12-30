import { db } from '@/db'
import { seasons } from '@/db/schema'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { createServerFn } from '@tanstack/react-start'
import { max, min, sql } from 'drizzle-orm'

export const getFirstAndLastSeason = createServerFn({
  method: 'GET',
})
  .middleware([errorMiddleware])
  .handler(async () => {
    try {
      const seasonObject = await db
        .select({
          firstSeason: min(seasons.intYear),
          lastSeason: max(seasons.intYear),
          firstWomenSeason: sql<
            number | null
          >`min(${seasons.intYear}) filter (where ${seasons.women})`,
          lastWomenSeason: sql<
            number | null
          >`max(${seasons.intYear}) filter (where ${seasons.women})`,
        })
        .from(seasons)
        .then((res) => {
          const object = res[0]

          if (!object.lastSeason || !object.firstSeason) {
            throw new Error('Säsongsdata saknas')
          }

          return {
            lastSeason: object.lastSeason,
            firstSeason: object.firstSeason,
            firstWomenSeason:
              object.firstWomenSeason ?? object.firstSeason,
            lastWomenSeason:
              object.lastWomenSeason ?? object.lastSeason,
          }
        })

      return { ...seasonObject }
    } catch (error) {
      catchError(error)
    }
  })
