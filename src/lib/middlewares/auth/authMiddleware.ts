import { createMiddleware } from '@tanstack/react-start'
import { auth } from '@clerk/tanstack-react-start/server'
import UnauthorizedError from '../errors/UnauthorizedError'

export const authMiddleware = createMiddleware({
  type: 'function',
}).server(async ({ next }) => {
  const { orgRole } = await auth()
  const isAdmin = orgRole === 'org:admin'
  if (!isAdmin) {
    throw new UnauthorizedError()
  }

  const result = await next({ context: { isAdmin } })
  return result
})
