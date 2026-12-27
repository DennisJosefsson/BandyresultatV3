import type * as ClerkServer from '@clerk/tanstack-react-start/server'
import { afterAll, vi } from 'vitest'
import { TEMPLATE_DATABASE, databaseUrl, withClient } from './connection'

const database = `bandy_test_${process.env.VITEST_POOL_ID}`

await withClient('postgres', async (client) => {
  await client.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  await client.query(`CREATE DATABASE ${database} TEMPLATE ${TEMPLATE_DATABASE}`)
})

// Read by src/db/index.ts, which the test file imports after this file.
process.env.DB_TEST_URL = databaseUrl(database)

vi.mock('@clerk/tanstack-react-start/server', async (importOriginal) => {
  const { getSession } = await import('../helpers/session')
  return {
    ...(await importOriginal<typeof ClerkServer>()),
    auth: () => Promise.resolve(getSession()),
    clerkClient: () => ({
      users: {
        getUser: (id: string) => Promise.resolve({ id }),
      },
    }),
  }
})

// Expected errors should not be saved in the test database, and the real
// function needs Start's request helpers.
vi.mock('@/lib/middlewares/errors/insertError', () => ({
  insertError: vi.fn(() => Promise.resolve([])),
}))

afterAll(async () => {
  const { db } = await import('@/db')
  await db.$client.end()
})
