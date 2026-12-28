import { and, count, desc, eq, max, sql } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { errors } from '@/db/schema'
import { db } from '@/db'
import { errorGroup, getLoggedAt } from './errorGroup'

export type ErrorGroup = Awaited<ReturnType<typeof getErrorGroups>>[number]

/** The latest groups of equal production errors, and the newest error in each. */
export const getErrors = createServerFn({
  method: 'GET',
})
  .middleware([authMiddleware, errorMiddleware])
  .handler(async () => {
    try {
      const backend = await getErrorGroups({ backend: true })
      const frontend = await getErrorGroups({ backend: false })

      const lastWeekCount = await db.$count(
        errors,
        and(eq(errors.production, true), sql`${errors.createdAt} > now() - interval '7 days'`),
      )

      return { backend, frontend, lastWeekCount }
    } catch (error) {
      catchError(error)
    }
  })

async function getErrorGroups({ backend }: { backend: boolean }) {
  const groups = db.$with('groups').as(
    db
      .select({
        latestId: max(errors.errorId).as('latest_id'),
        count: count().as('count'),
      })
      .from(errors)
      .where(and(eq(errors.production, true), eq(errors.backend, backend)))
      .groupBy(errors.name, errorGroup),
  )

  const rows = await db
    .with(groups)
    .select({
      errorId: errors.errorId,
      name: errors.name,
      message: errorGroup,
      createdAt: errors.createdAt,
      date: errors.date,
      count: groups.count,
    })
    .from(errors)
    .innerJoin(groups, eq(groups.latestId, errors.errorId))
    .orderBy(desc(errors.errorId))
    .limit(10)

  return rows.map(({ createdAt, date, ...row }) => ({
    ...row,
    backend,
    loggedAt: getLoggedAt({ createdAt, date }),
  }))
}
