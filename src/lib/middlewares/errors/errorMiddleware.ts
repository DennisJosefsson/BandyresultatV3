import { redirect } from '@tanstack/react-router'
import { createMiddleware } from '@tanstack/react-start'
import DatabaseConnectionError from './ConnectionError'
import DbError from './DbError'
import UnauthorizedError from './UnauthorizedError'
import ZodParsingError from './ZodParsingError'
import { insertError } from './insertError'

const logErrorToDatabase = async (error: Error) => {
  const cause =
    error.cause instanceof Error
      ? error.cause.message
      : 'Ingen cause'
  const errorData = {
    name: error.name,
    message: `${error.message} och ${cause}`,
    body: error.stack ?? 'Ingen stack',
    date: new Date().toISOString(),
    backend: false,
  }
  try {
    await insertError(errorData)
  } catch (insertFailure) {
    // The original error matters more than a missing log row.
    console.error('Could not save error', insertFailure)
  }
}

export const errorMiddleware = createMiddleware({
  type: 'function',
}).server(async ({ next }) => {
  try {
    const result = await next()

    return result
  } catch (error) {
    if (error) {
      if (error instanceof ZodParsingError) {
        await logErrorToDatabase(error)
        console.error('Zod parsing error', error.message)
        throw error
      } else if (error instanceof UnauthorizedError) {
        await logErrorToDatabase(error)
        throw redirect({
          to: '/unauthorized',
          search: { women: false },
          state: {
            redirectCause: error.message,
          },
        })
      } else if (error instanceof DbError) {
        await logErrorToDatabase(error)
        console.error(
          'Database error:',
          error.name,
          error.message,
          error.context.constraint,
          error.context.query,
        )

        throw error
      } else if (error instanceof DatabaseConnectionError) {
        //
        console.error('Connection error', error)
        throw error
      } else if (error instanceof Error) {
        await logErrorToDatabase(error)
        console.error('Unknown error', error.message)
        throw error
      }
    }
  }

  const result = await next()

  return result
})
