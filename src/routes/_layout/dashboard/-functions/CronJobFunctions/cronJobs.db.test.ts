import { beforeAll, expect, test } from 'vitest'
import { sql } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import { db } from '@/db'
import { getCronJobs } from './cronJobs'

// The test database has no pg_cron, so this makes the columns that are read.
beforeAll(async () => {
  await db.execute(sql`create schema cron`)
  await db.execute(sql`create table cron.job (jobid bigint, jobname text, active boolean)`)
  await db.execute(sql`create table cron.job_run_details (
    jobid bigint, runid bigint, status text, return_message text,
    start_time timestamptz, end_time timestamptz)`)
  await db.execute(sql`insert into cron.job values
    (1, 'lyckad', true), (2, 'trasig', true), (3, 'avstängd', false), (4, 'ny', true)`)
  await db.execute(sql`insert into cron.job_run_details values
    (1, 1, 'succeeded', '', '2026-11-16 20:00+00', '2026-11-16 20:00:02+00'),
    (1, 2, 'succeeded', '', '2026-11-17 20:00+00', '2026-11-17 20:00:04+00'),
    (2, 3, 'succeeded', '', '2026-11-15 20:00+00', '2026-11-15 20:00:10+00'),
    (2, 4, 'failed', 'connection failed', '2026-11-16 20:00+00', '2026-11-16 20:00:00+00'),
    (3, 5, 'failed', '', '2026-11-16 20:00+00', '2026-11-16 20:00:00+00')`)
})

test('lists active jobs with their latest run, failed first', async () => {
  const jobs = await callServerFn(() => getCronJobs(), { as: 'admin' })

  expect(jobs).toEqual([
    {
      jobId: 2,
      jobName: 'trasig',
      status: 'failed',
      returnMessage: 'connection failed',
      startedAt: '2026-11-16T20:00:00.000Z',
      duration: 0,
      averageDuration: 10,
    },
    {
      jobId: 1,
      jobName: 'lyckad',
      status: 'succeeded',
      returnMessage: '',
      startedAt: '2026-11-17T20:00:00.000Z',
      duration: 4,
      averageDuration: 3,
    },
    {
      jobId: 4,
      jobName: 'ny',
      status: null,
      returnMessage: null,
      startedAt: null,
      duration: null,
      averageDuration: null,
    },
  ])
})
