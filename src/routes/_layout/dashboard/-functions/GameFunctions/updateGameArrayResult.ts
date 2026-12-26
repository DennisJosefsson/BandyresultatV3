import { db } from '@/db'
import { games, teamgames } from '@/db/schema'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import Error404 from '@/lib/middlewares/errors/404Error'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { parseGameResult } from '../dataParsers/parseGameResults'
import { findTitleHolder, takesTitle } from './titleHolder'
import type { Transaction } from './titleHolder'

export const gameEditArray = zd.object({
  gameArray: zd.array(parseGameResult),
})

type GameObject = zd.infer<typeof parseGameResult>

export const updateGameArrayResult = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator(gameEditArray)
  .handler(async ({ data: { gameArray } }) => {
    try {
      // One at a time: with Promise.all, updates still waiting when one
      // fails would run after the rollback, outside the transaction.
      await db.transaction(async (tx) => {
        for (const game of gameArray) {
          await updateGames({ tx, gameObject: game })
        }
      })

      //   const updatedGame = await db
      //     .update(games)
      //     .set({
      //       result: data.result,
      //       otResult: data.otResult,
      //       halftimeResult: data.halftimeResult,
      //       homeGoal: data.homeGoal,
      //       awayGoal: data.awayGoal,
      //       halftimeHomeGoal: data.halftimeHomeGoal,
      //       halftimeAwayGoal: data.halftimeAwayGoal,
      //       date: data.date,
      //       played: true,
      //       penalties: data.penalties,
      //       extraTime: data.extraTime,
      //     })
      //     .where(eq(games.gameId, data.gameId))
      //     .returning({ gameId: games.gameId })

      //   if (updatedGame.length === 0) {
      //     return { status: 404, message: 'Match saknas' }
      //   }

      //   const updatedHomeTeamGame = await db
      //     .update(teamgames)
      //     .set({
      //       ...data.homeTeamTeamGame,
      //       currInoffChamp:
      //         data.homeTeamTeamGame.win &&
      //         currInoffChamp === data.awayTeamId
      //           ? true
      //           : false,
      //     })
      //     .where(
      //       eq(teamgames.teamGameId, data.homeTeamGameId),
      //     )
      //     .returning()

      //   const updatedAwayTeamGame = await db
      //     .update(teamgames)
      //     .set({
      //       ...data.awayTeamTeamGame,
      //       currInoffChamp:
      //         data.awayTeamTeamGame.win &&
      //         currInoffChamp === data.homeTeamId
      //           ? true
      //           : false,
      //     })
      //     .where(
      //       eq(teamgames.teamGameId, data.awayTeamGameId),
      //     )
      //     .returning()

      //   if (
      //     updatedHomeTeamGame.length === 0 ||
      //     updatedAwayTeamGame.length === 0
      //   ) {
      //     return { status: 404, message: 'Teamgames saknas.' }
      //   }

      //   return {
      //     status: 200,
      //     message: `Resultat ändrat till ${data.result}.`,
      //   }

      return {
        status: 200,
        message: `${gameArray.length} matcher inskickade, ${gameArray.length} resultat uppdaterade.`,
      }
    } catch (error) {
      catchError(error)
    }
  })

type FunctionProps = {
  tx: Transaction
  gameObject: GameObject
}

async function updateGames({
  tx,
  gameObject,
}: FunctionProps) {
  const titleHolder = await findTitleHolder(tx, {
    women: gameObject.game.women,
    date: gameObject.game.date,
    gameId: gameObject.gameId,
  })

  const updatedGame = await tx
    .update(games)
    .set({
      result: gameObject.game.result,
      otResult: gameObject.game.otResult,
      halftimeResult: gameObject.game.halftimeResult,
      homeGoal: gameObject.game.homeGoal,
      awayGoal: gameObject.game.awayGoal,
      halftimeHomeGoal: gameObject.game.halftimeHomeGoal,
      halftimeAwayGoal: gameObject.game.halftimeAwayGoal,
      date: gameObject.game.date,
      played: true,
      penalties: gameObject.game.penalties,
      extraTime: gameObject.game.extraTime,
      neutral: gameObject.game.neutral,
    })
    .where(eq(games.gameId, gameObject.gameId))
    .returning({ gameId: games.gameId })

  if (updatedGame.length === 0) {
    throw new Error404({ message: 'Match saknas' })
  }

  const updatedHomeTeamGame = await tx
    .update(teamgames)
    .set({
      ...gameObject.homeTeamTeamGame,
      currInoffChamp: takesTitle(
        gameObject.homeTeamTeamGame,
        titleHolder,
      ),
    })
    .where(
      eq(teamgames.teamGameId, gameObject.homeTeamGameId),
    )
    .returning()

  if (updatedHomeTeamGame.length === 0) {
    throw new Error404({ message: 'homeTeamGame saknas' })
  }

  const updatedAwayTeamGame = await tx
    .update(teamgames)
    .set({
      ...gameObject.awayTeamTeamGame,
      currInoffChamp: takesTitle(
        gameObject.awayTeamTeamGame,
        titleHolder,
      ),
    })
    .where(
      eq(teamgames.teamGameId, gameObject.awayTeamGameId),
    )
    .returning()

  if (updatedAwayTeamGame.length === 0) {
    throw new Error404({ message: 'awayTeamGame saknas' })
  }

  return { status: 200 }
}
