import { db } from '@/db'
import { errors } from '@/db/schema'
import Error404 from '@/lib/middlewares/errors/404Error'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  ne,
} from 'drizzle-orm'
import { errorGroup, getLoggedAt } from './errorGroup'

type ErrorReturn =
  | {
      status: 200
      error: typeof errors.$inferSelect & {
        loggedAt: string | null
      }
      similar: {
        count: number
        latest: Array<{
          errorId: number
          loggedAt: string | null
        }>
      }
    }
  | { status: 404; message: string }
  | undefined

const validateId = zd.object({ errorId: zd.number() })

export const getSingleError = createServerFn({
  method: 'GET',
})
  .validator(validateId)
  .middleware([authMiddleware, errorMiddleware])
  .handler(
    async ({ data: { errorId } }): Promise<ErrorReturn> => {
      try {
        const [row] = await db
          .select({
            ...getTableColumns(errors),
            group: errorGroup,
          })
          .from(errors)
          .where(eq(errors.errorId, errorId))

        if (!row) {
          throw new Error404({
            message: `Finns inget error med id ${errorId}.`,
          })
        }

        const { group, ...error } = row

        // Other production errors that share a row in the list of errors.
        const isSimilar = and(
          eq(errors.production, true),
          ne(errors.errorId, errorId),
          eq(errorGroup, group),
          error.name === null
            ? undefined
            : eq(errors.name, error.name),
          error.backend === null
            ? undefined
            : eq(errors.backend, error.backend),
        )

        const [similar] = await db
          .select({ count: count() })
          .from(errors)
          .where(isSimilar)

        const latest = await db
          .select({
            errorId: errors.errorId,
            createdAt: errors.createdAt,
            date: errors.date,
          })
          .from(errors)
          .where(isSimilar)
          .orderBy(desc(errors.errorId))
          .limit(10)

        return {
          status: 200,
          error: { ...error, loggedAt: getLoggedAt(error) },
          similar: {
            count: similar.count,
            latest: latest.map((other) => ({
              errorId: other.errorId,
              loggedAt: getLoggedAt(other),
            })),
          },
        }
      } catch (error) {
        if (error instanceof Error404) {
          return { status: 404, message: error.message }
        }
        catchError(error)
      }
    },
  )
