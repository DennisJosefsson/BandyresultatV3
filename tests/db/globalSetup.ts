import { readFile } from 'node:fs/promises'
import { inRefreshOrder } from './views'
import { TEMPLATE_DATABASE, withClient } from './connection'

const isServerUp = () => withClient('postgres', () => Promise.resolve(true)).catch(() => false)

/**
 * Builds an empty database with the real schema. Each test file gets its own
 * copy of it, see setupFile.ts.
 */
export default async function setup() {
  if (!(await isServerUp())) {
    throw new Error('The test database is not running. Start it with "pnpm database:test".')
  }

  await withClient('postgres', async (client) => {
    await client.query(`DROP DATABASE IF EXISTS ${TEMPLATE_DATABASE} WITH (FORCE)`)
    await client.query(`CREATE DATABASE ${TEMPLATE_DATABASE}`)
  })

  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')

  await withClient(TEMPLATE_DATABASE, async (client) => {
    await client.query(schema)

    // REFRESH ... CONCURRENTLY, used by the site, fails on a view that has
    // never been populated.
    const { rows } = await client.query<{ matviewname: string }>(
      'SELECT matviewname FROM pg_matviews ORDER BY matviewname',
    )
    for (const view of inRefreshOrder(rows.map((row) => row.matviewname))) {
      await client.query(`REFRESH MATERIALIZED VIEW public.${view}`)
    }
  })
}
