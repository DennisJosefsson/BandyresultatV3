import { runWithStartContext } from '@tanstack/start-storage-context'
import { startInstance } from '@/start'
import type { Role } from './session'
import { setRole } from './session'

/**
 * Runs a server function in a Start request context, with its validator and
 * middleware and the function middleware from src/start.ts. The request
 * middleware (CSRF and Clerk) is left out; `as` sets who is signed in.
 *
 *   await callServerFn(() => deleteGame({ data: { gameId } }), { as: 'admin' })
 *
 * Start's request helpers, such as getCookie and getRequestIP, do not work
 * here. TanStack plans an official helper, runInRequest, that could replace
 * this one: https://github.com/TanStack/router/pull/8940
 */
export const callServerFn = async <T>(
  callback: () => Promise<T>,
  { as = 'signedOut' }: { as?: Role } = {},
): Promise<T> => {
  const startOptions = await startInstance.getOptions()

  setRole(as)
  try {
    return await runWithStartContext(
      {
        request: new Request('http://localhost/'),
        startOptions,
        getRouter: () => {
          throw new Error('No router in server function tests.')
        },
        contextAfterGlobalMiddlewares: {},
        executedRequestMiddlewares: new Set(),
        handlerType: 'serverFn',
      },
      callback,
    )
  } finally {
    setRole('signedOut')
  }
}
