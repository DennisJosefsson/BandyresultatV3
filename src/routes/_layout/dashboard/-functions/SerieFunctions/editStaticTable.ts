import { db } from '@/db'
import { tables } from '@/db/schema'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { editStaticTableArray } from '@/lib/types/table'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'

export const editStaticTable = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator(editStaticTableArray)
  .handler(async ({ data: { tableArray } }) => {
    try {
      if (tableArray.length === 0) {
        throw new Error('TableArray måste ha data.')
      }

      await db.transaction(async (tx) => {
        for (const table of tableArray) {
          const { tableId, teamName, ...rest } = table
          const updatedRows = await tx
            .update(tables)
            .set(rest)
            .where(eq(tables.tableId, tableId))
            .returning({ tableId: tables.tableId })

          if (updatedRows.length === 0) {
            throw new Error('Tabellrad saknas.')
          }
        }
      })

      return {
        status: 200,
        message: 'StaticTable uppdaterade.',
      }
    } catch (error) {
      catchError(error)
    }
  })
