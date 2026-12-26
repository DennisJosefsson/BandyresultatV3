import { db } from '@/db'
import { games, teamgames } from '@/db/schema'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { createServerFn } from '@tanstack/react-start'
import { TransactionRollbackError, eq } from 'drizzle-orm'
import { parseGameResult } from '../dataParsers/parseGameResults'
import { findTitleHolder, takesTitle } from './titleHolder'

export const updateResult = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator(parseGameResult)
  .handler(async ({ data }) => {
    try {
      return await db.transaction(async (tx) => {
        const titleHolder = await findTitleHolder(tx, {
          women: data.game.women,
          date: data.game.date,
          gameId: data.gameId,
        })

        const updatedGame = await tx
          .update(games)
          .set({
            result: data.game.result,
            otResult: data.game.otResult,
            halftimeResult: data.game.halftimeResult,
            homeGoal: data.game.homeGoal,
            awayGoal: data.game.awayGoal,
            halftimeHomeGoal: data.game.halftimeHomeGoal,
            halftimeAwayGoal: data.game.halftimeAwayGoal,
            date: data.game.date,
            played: true,
            penalties: data.game.penalties,
            extraTime: data.game.extraTime,
            neutral: data.game.neutral,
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
            ...data.homeTeamTeamGame,
            currInoffChamp: takesTitle(
              data.homeTeamTeamGame,
              titleHolder,
            ),
          })
          .where(
            eq(teamgames.teamGameId, data.homeTeamGameId),
          )
          .returning()

        const updatedAwayTeamGame = await tx
          .update(teamgames)
          .set({
            ...data.awayTeamTeamGame,
            currInoffChamp: takesTitle(
              data.awayTeamTeamGame,
              titleHolder,
            ),
          })
          .where(
            eq(teamgames.teamGameId, data.awayTeamGameId),
          )
          .returning()

        if (
          updatedHomeTeamGame.length === 0 ||
          updatedAwayTeamGame.length === 0
        ) {
          tx.rollback()
        }

        return {
          status: 200 as const,
          message: `Resultat ändrat till ${data.game.result}.`,
        }
      })
    } catch (error) {
      if (error instanceof TransactionRollbackError) {
        return { status: 404, message: 'Teamgames saknas.' }
      }
      catchError(error)
    }
  })
