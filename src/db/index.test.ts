import { expect, test, vi } from 'vitest'

vi.mock('@/lib/env/sharedEnv.ts', () => ({ sharedEnv: { NODE_ENV: 'production' } }))

test('the database cannot be used outside a request', async () => {
  const { db } = await import('.')
  const { teams } = await import('./schema')

  await expect(db.select().from(teams)).rejects.toMatchObject({
    cause: { message: 'The database can only be used during a request.' },
  })
})
