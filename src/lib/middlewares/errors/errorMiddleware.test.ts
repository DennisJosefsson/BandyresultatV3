import { beforeEach, expect, test, vi } from 'vitest'
import { insertError } from './insertError'
import { errorMiddleware } from './errorMiddleware'
import DbError from './DbError'

vi.mock('./insertError', () => ({ insertError: vi.fn() }))

const error = new DbError({
  message: 'Trasig fråga',
  context: { query: 'SELECT', constraint: 'Ingen' },
})

const runMiddleware = () => {
  const server = errorMiddleware.options.server as unknown as (options: {
    next: () => Promise<never>
  }) => Promise<unknown>
  return server({ next: () => Promise.reject(error) })
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  vi.mocked(insertError).mockReset()
})

test('waits until the error is saved', async () => {
  let saved = false
  vi.mocked(insertError).mockImplementation(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20))
    saved = true
    return []
  })

  await expect(runMiddleware()).rejects.toBe(error)
  expect(saved).toBe(true)
})

test('throws the original error when it cannot be saved', async () => {
  vi.mocked(insertError).mockRejectedValue(new Error('Ingen databas'))

  await expect(runMiddleware()).rejects.toBe(error)
  expect(insertError).toHaveBeenCalledTimes(1)
})

test('saves the error as a backend error with its own message', async () => {
  vi.mocked(insertError).mockResolvedValue([])

  await expect(runMiddleware()).rejects.toBe(error)
  expect(insertError).toHaveBeenCalledWith(
    expect.objectContaining({ backend: true, message: 'Trasig fråga' }),
  )
})
