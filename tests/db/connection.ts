import { Client } from 'pg'
import { getLocalDatabaseUrl } from '@/lib/env/getLocalDatabaseUrl'

/** Must match the testDatabase service in docker-compose.yml. */
const SERVER_URL = 'postgresql://test:test@127.0.0.1:6666'

export const TEMPLATE_DATABASE = 'bandy_template'

export const databaseUrl = (database: string) =>
  getLocalDatabaseUrl('DB_TEST_URL', `${SERVER_URL}/${database}`)

export const withClient = async <T>(
  database: string,
  callback: (client: Client) => Promise<T>,
): Promise<T> => {
  const client = new Client({
    connectionString: databaseUrl(database),
  })
  await client.connect()
  try {
    return await callback(client)
  } finally {
    await client.end()
  }
}
