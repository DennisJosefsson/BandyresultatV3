import { eq } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { newStaticTableArray } from '@/lib/types/table'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { series, tables } from '@/db/schema'
import { db } from '@/db'

export const addStaticTable = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator(newStaticTableArray)
  .handler(async ({ data }) => {
    try {
      if (data.tableArray.length === 0) {
        throw new Error('TableArray måste ha data.')
      }

      const serieId = data.tableArray[0].serieId

      await db.transaction(async (tx) => {
        // Updating the serie first locks it, so a second request sent at the
        // same time waits here and then finds the stored table.
        await tx.update(series).set({ hasStatic: true }).where(eq(series.serieId, serieId))

        const storedRows = await tx.$count(tables, eq(tables.serieId, serieId))
        if (storedRows > 0) {
          throw new Error('Serietabell finns redan.')
        }

        await tx.insert(tables).values(data.tableArray)
      })

      return { status: 200, message: 'Tabeller inlagda.' }
    } catch (error) {
      catchError(error)
    }
  })
