import { beforeEach, expect, test } from 'vitest'
import { sql } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import { resetDb } from '@tests/db/helpers'
import { errors } from '@/db/schema'
import { db } from '@/db'
import { getSingleError } from './getSingleError'
import { getErrors } from './getErrors'

type NewError = typeof errors.$inferInsert

const addErrors = (...rows: Array<NewError>) =>
  db.insert(errors).values(
    rows.map((row) => ({
      name: 'TypeError',
      production: true,
      backend: false,
      date: '2026-11-17T17:09:02.102Z',
      createdAt: '2026-11-17 17:09:02+00',
      ...row,
    })),
  )

const readErrors = async () => {
  const data = await callServerFn(() => getErrors(), { as: 'admin' })
  if (!data) throw new Error('No errors returned')
  return data
}

beforeEach(resetDb)

test('groups failed file loads whatever the browser and file', async () => {
  await addErrors(
    { message: 'Importing a module script failed.' },
    { message: 'Failed to fetch dynamically imported module: https://example.com/a.js' },
    { message: 'error loading dynamically imported module: https://example.com/b.js' },
    { message: 'Failed to fetch' },
  )

  const { frontend } = await readErrors()

  expect(frontend.map(({ errorId, message, count }) => [errorId, message, count])).toEqual([
    [4, 'Failed to fetch', 1],
    [3, 'Kunde inte ladda en JavaScript-fil', 3],
  ])
})

test('groups failed queries with different parameters, and older messages', async () => {
  await addErrors(
    { backend: true, message: 'Failed query: select 1\nparams: 1 och Ingen cause' },
    { backend: true, message: 'Failed query: select 1\nparams: 2' },
    { backend: true, message: 'Trasig och Ingen cause' },
    { backend: true, message: 'Trasig' },
  )

  const { backend } = await readErrors()

  expect(backend.map(({ message, count }) => [message, count])).toEqual([
    ['Trasig', 2],
    ['Failed query: select 1', 2],
  ])
})

test('separates backend from frontend and leaves out development', async () => {
  await addErrors(
    { message: 'Fel', backend: true },
    { message: 'Fel', backend: false },
    { message: 'Fel', production: false },
  )

  const { backend, frontend } = await readErrors()

  expect(backend.map(({ errorId, count }) => [errorId, count])).toEqual([[1, 1]])
  expect(frontend.map(({ errorId, count }) => [errorId, count])).toEqual([[2, 1]])
})

test('counts production errors from the last seven days', async () => {
  await addErrors(
    { message: 'Ny' },
    { message: 'Gammal' },
    { message: 'Utan tid', createdAt: null },
  )
  await db.execute(sql`update errors set created_at = now() - interval '6 days' where error_id = 1`)
  await db.execute(sql`update errors set created_at = now() - interval '8 days' where error_id = 2`)

  expect((await readErrors()).lastWeekCount).toBe(1)
})

test('reads the time of older rows from date', async () => {
  await addErrors({
    message: 'Gammal',
    createdAt: null,
    date: 'Mon Jul 06 2026 08:16:13 GMT+0200 (Central European Summer Time)',
  })

  expect((await readErrors()).frontend[0].loggedAt).toBe('2026-07-06T06:16:13.000Z')
})

test('returns one error with the others like it', async () => {
  await addErrors(
    { message: 'Importing a module script failed.' },
    { message: 'Failed to fetch dynamically imported module: https://example.com/a.js' },
    { message: 'Failed to fetch' },
  )

  const data = await callServerFn(() => getSingleError({ data: { errorId: 1 } }), { as: 'admin' })

  expect(data).toMatchObject({
    status: 200,
    error: { message: 'Importing a module script failed.', loggedAt: '2026-11-17T17:09:02.000Z' },
    similar: { count: 1, latest: [{ errorId: 2 }] },
  })
})

test('returns 404 for an error that does not exist', async () => {
  const data = await callServerFn(() => getSingleError({ data: { errorId: 1 } }), { as: 'admin' })

  expect(data).toMatchObject({ status: 404 })
})
