import { avg, desc, eq, sql } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { cronJob, cronJobRunDetails } from '@/db/schema'
import { db } from '@/db'

export type CronJob = NonNullable<Awaited<ReturnType<typeof getCronJobs>>>[number]

const seconds = sql<number>`extract(epoch from ${cronJobRunDetails.endTime} - ${cronJobRunDetails.startTime})`

/** Every active job with its latest run. Failed jobs come first, then the latest run. */
export const getCronJobs = createServerFn({
  method: 'GET',
})
  .middleware([authMiddleware])
  .handler(async () => {
    try {
      const latestRuns = db.$with('latest_runs').as(
        db
          .selectDistinctOn([cronJobRunDetails.jobId], {
            jobId: cronJobRunDetails.jobId,
            status: cronJobRunDetails.status,
            returnMessage: cronJobRunDetails.returnMessage,
            // pg_cron stores a time zone, which the declared column type lacks.
            startedAt: sql<number>`extract(epoch from ${cronJobRunDetails.startTime})`.as(
              'started_at',
            ),
            duration: seconds.as('duration'),
          })
          .from(cronJobRunDetails)
          .orderBy(cronJobRunDetails.jobId, desc(cronJobRunDetails.runId)),
      )

      // Failed runs often stop at once and would lower the average.
      const averages = db.$with('averages').as(
        db
          .select({
            jobId: cronJobRunDetails.jobId,
            averageDuration: avg(seconds).as('average_duration'),
          })
          .from(cronJobRunDetails)
          .where(eq(cronJobRunDetails.status, 'succeeded'))
          .groupBy(cronJobRunDetails.jobId),
      )

      const rows = await db
        .with(latestRuns, averages)
        .select({
          jobId: cronJob.jobId,
          jobName: cronJob.jobName,
          status: latestRuns.status,
          returnMessage: latestRuns.returnMessage,
          startedAt: latestRuns.startedAt,
          duration: latestRuns.duration,
          averageDuration: averages.averageDuration,
        })
        .from(cronJob)
        .leftJoin(latestRuns, eq(latestRuns.jobId, cronJob.jobId))
        .leftJoin(averages, eq(averages.jobId, cronJob.jobId))
        .where(eq(cronJob.active, true))
        .orderBy(
          sql`${latestRuns.status} = 'failed' desc nulls last`,
          sql`${latestRuns.startedAt} desc nulls last`,
          cronJob.jobId,
        )

      return rows.map((row) => ({
        ...row,
        // A bigint in pg_cron, which arrives as a string.
        jobId: Number(row.jobId),
        startedAt:
          row.startedAt === null ? null : new Date(Number(row.startedAt) * 1000).toISOString(),
        duration: row.duration === null ? null : Number(row.duration),
        averageDuration: row.averageDuration === null ? null : Number(row.averageDuration),
      }))
    } catch (error) {
      catchError(error)
    }
  })
