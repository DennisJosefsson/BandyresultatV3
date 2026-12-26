import { TransactionRollbackError, eq } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { games, teamgames } from '@/db/schema'
import { db } from '@/db'
import { parseUpdateDate } from '../dataParsers/parseUpdateDate'

export const updateDate = createServerFn({ method: 'POST' })
  .middleware([authMiddleware, errorMiddleware])
  .validator(parseUpdateDate)
  .handler(async ({ data }) => {
    try {
      return await db.transaction(async (tx) => {
        const updatedGame = await tx
          .update(games)
          .set({
            date: data.date,
          })
          .where(eq(games.gameId, data.gameId))
          .returning({ gameId: games.gameId })

        if (updatedGame.length === 0) {
          return {
            status: 404 as const,
            message: 'Match saknas',
          }
        }

        const updatedHomeTeamGame = await tx
          .update(teamgames)
          .set({
            date: data.date,
          })
          .where(eq(teamgames.teamGameId, data.homeTeamGameId))
          .returning()

        const updatedAwayTeamGame = await tx
          .update(teamgames)
          .set({
            date: data.date,
          })
          .where(eq(teamgames.teamGameId, data.awayTeamGameId))
          .returning()

        if (updatedHomeTeamGame.length === 0 || updatedAwayTeamGame.length === 0) {
          tx.rollback()
        }

        return {
          status: 200 as const,
          message: `Matchdatum ändrat till ${data.date}`,
        }
      })
    } catch (error) {
      if (error instanceof TransactionRollbackError) {
        return { status: 404, message: 'Teamgames saknas.' }
      }
      catchError(error)
    }
  })
