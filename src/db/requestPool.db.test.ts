import { afterAll, beforeEach, expect, test } from 'vitest'
import { Pool } from 'pg'
import { eq, sql } from 'drizzle-orm'
import { resetDb } from '@tests/db/helpers'
import { county } from './schema'
import { getRequestPool, runWithRequestPool } from './requestPool'
import { db } from '.'

const pools = new Set<Pool>()

/** Runs the callback as a request to the Worker would. */
const inRequest = <T>(callback: () => Promise<T>) =>
  runWithRequestPool(process.env.DB_TEST_URL!, () => {
    pools.add(getRequestPool()!)
    return callback()
  })

const getConnectionId = async (source: Pick<typeof db, 'execute'>) => {
  const { rows } = await source.execute<{ pid: number }>(sql`SELECT pg_backend_pid() AS pid`)
  return rows[0].pid
}

// Created before there is a request, like the queries in preparedQueries/.
const preparedCounty = db
  .select({ name: county.name })
  .from(county)
  .where(eq(county.countyId, sql.placeholder('countyId')))
  .prepare('requestPoolCounty')

const testCounty = { countyId: 1, name: 'Testlän' }

beforeEach(resetDb)

afterAll(async () => {
  await Promise.all([...pools].map((pool) => pool.end()))
})

test('the client is a Pool, which Drizzle requires for transactions', () => {
  expect(db.$client).toBeInstanceOf(Pool)
})

test('a transaction keeps one connection while other queries run', async () => {
  await inRequest(() =>
    db.transaction(async (tx) => {
      const before = await getConnectionId(tx)
      const others = await Promise.all([getConnectionId(db), getConnectionId(db)])
      const after = await getConnectionId(tx)

      expect(after).toBe(before)
      expect(others).not.toContain(before)
    }),
  )
})

test('a failed transaction leaves nothing behind', async () => {
  await inRequest(async () => {
    await expect(
      db.transaction(async (tx) => {
        await tx.insert(county).values(testCounty)
        throw new Error('Avbruten')
      }),
    ).rejects.toThrow('Avbruten')

    expect(await db.$count(county)).toBe(0)
  })
})

test('a prepared query created at load time works in several requests', async () => {
  await db.insert(county).values(testCounty)

  for (let request = 0; request < 2; request++) {
    expect(await inRequest(() => preparedCounty.execute({ countyId: 1 }))).toEqual([
      { name: 'Testlän' },
    ])
  }
})

test('simultaneous requests do not share connections', async () => {
  const [first, second] = await Promise.all([
    inRequest(async () => ({ pool: getRequestPool(), id: await getConnectionId(db) })),
    inRequest(async () => ({ pool: getRequestPool(), id: await getConnectionId(db) })),
  ])

  expect(first.pool).not.toBe(second.pool)
  expect(first.id).not.toBe(second.id)
})
