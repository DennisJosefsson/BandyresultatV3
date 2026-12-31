import { Pool } from 'pg'
import { AsyncLocalStorage } from 'node:async_hooks'

const requestPool = new AsyncLocalStorage<Pool>()

export const getRequestPool = () => requestPool.getStore()

/**
 * Gives everything that runs in the callback its own database pool. A Worker
 * cannot use a connection from another request, so each request needs one.
 *
 * The pool is not closed here, as the page may still be streaming when the
 * callback returns. The connections end with the request, and Hyperdrive
 * keeps the real ones open.
 *
 * All requests share Hyperdrive's 10 connections, and fail if they wait too
 * long for one. The low limit keeps a single page from taking many of them.
 */
export const runWithRequestPool = <T>(connectionString: string, callback: () => T) => {
  const pool = new Pool({ connectionString, max: 2 })
  // Without a listener, a lost idle connection would be an uncaught error.
  pool.on('error', (error) => {
    console.error('Idle database connection failed', error)
  })

  return requestPool.run(pool, callback)
}
