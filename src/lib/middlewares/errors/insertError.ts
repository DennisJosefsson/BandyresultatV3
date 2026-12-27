import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'
import { createServerOnlyFn } from '@tanstack/react-start'
import { errors } from '@/db/schema'
import { db } from '@/db'

type ErrorData = Omit<typeof errors.$inferInsert, 'production' | 'origin'>

/**
 * Saves an error in the database. errorMiddleware uses this and not the
 * server function logError: that one runs errorMiddleware too, so a failed
 * insert would be logged again without end.
 */
export const insertError = createServerOnlyFn(async (data: ErrorData) => {
  const insertedErrors = await db
    .insert(errors)
    .values({
      production: process.env.NODE_ENV === 'production',
      // Cloudflare passes the visitor's address in this header.
      origin: getRequestHeader('cf-connecting-ip') ?? getRequestIP() ?? 'Ingen IP',
      ...data,
    })
    .returning()

  return insertedErrors
})
