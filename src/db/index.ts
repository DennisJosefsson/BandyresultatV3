import type { PoolConfig } from 'pg'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { config } from 'dotenv'
import { sharedEnv } from '@/lib/env/sharedEnv.ts'
import { serverEnv } from '@/lib/env/serverEnv.ts'
import { getTestDatabaseUrl } from '@/lib/env/getTestDatabaseUrl.ts'
import * as schema from './schema.ts'

config()

const prodConfig = {
  host: serverEnv.DB_HOST,
  port: serverEnv.DB_PORT,
  user: serverEnv.DB_USERNAME,
  password: serverEnv.DB_PASSWORD,
  database: serverEnv.DB_NAME,
  ssl: { ca: serverEnv.PEM },
  // Aiven's Free plan allows 20 connections in total.
  max: 5,
} satisfies PoolConfig

const getDbConfig = (): PoolConfig => {
  switch (sharedEnv.NODE_ENV) {
    case 'development':
      return { connectionString: serverEnv.DB_DEVELOPMENT_URL }
    case 'test':
      return {
        connectionString: getTestDatabaseUrl(serverEnv.DB_TEST_URL),
      }
    default:
      return prodConfig
  }
}

const pool = new Pool(getDbConfig())
export const db = drizzle(pool, { schema })
