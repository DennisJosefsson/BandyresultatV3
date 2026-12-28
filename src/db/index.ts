import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sharedEnv } from '@/lib/env/sharedEnv.ts'
import { serverEnv } from '@/lib/env/serverEnv.ts'
import { getLocalDatabaseUrl } from '@/lib/env/getLocalDatabaseUrl.ts'
import * as schema from './schema.ts'
import { getRequestPool } from './requestPool.ts'

let testPool: Pool | undefined

const getPool = () => {
  const pool = getRequestPool()
  if (pool) return pool

  if (sharedEnv.NODE_ENV === 'test') {
    testPool ??= new Pool({
      connectionString: getLocalDatabaseUrl('DB_TEST_URL', serverEnv.DB_TEST_URL),
    })
    return testPool
  }

  throw new Error('The database can only be used during a request.')
}

/**
 * Forwards to the pool of the current request. Prepared queries are created
 * when their file loads and keep the client they were given, so `db` needs
 * one client that works in every request.
 *
 * It must be an instance of Pool. Drizzle checks that before a transaction,
 * and would otherwise spread its queries over several connections.
 */
const client = new Proxy(Object.create(Pool.prototype) as Pool, {
  get: (_target, property) => {
    const pool = getPool()
    const value: unknown = Reflect.get(pool, property, pool)
    return typeof value === 'function' ? value.bind(pool) : value
  },
})

export const db = drizzle({ client, schema })
