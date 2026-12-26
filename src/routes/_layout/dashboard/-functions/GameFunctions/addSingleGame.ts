import { db } from '@/db'
import { games, teamgames } from '@/db/schema'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { createServerFn } from '@tanstack/react-start'
import { parseNewGameWithResult } from '../dataParsers/parseGameResults'

export const addSingleGame = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator(parseNewGameWithResult)
  .handler(async ({ data }) => {
    try {
      const {
        homeTeamTeamGame,
        awayTeamTeamGame,
        game,
        ...rest
      } = data

      await db.transaction(async (tx) => {
        const newGame = await tx
          .insert(games)
          .values({ ...game, ...rest })
          .returning({ gameId: games.gameId })
          .then((res) => res[0])

        const currChamp = await tx.query.teamgames.findFirst({
          where: (teamgamesSchema, { and, eq }) =>
            and(
              eq(teamgamesSchema.currInoffChamp, true),
              eq(teamgamesSchema.women, game.women),
            ),
          orderBy: (teamgamesSchema, { desc }) =>
            desc(teamgamesSchema.date),
        })

        let currInoffChamp: number | null
        if (!currChamp) {
          currInoffChamp = null
        } else {
          currInoffChamp = currChamp.teamId
        }

        const homeTeamNewCurrChamp =
          data.homeTeamTeamGame.win &&
          currInoffChamp === data.awayTeamId
            ? true
            : false

        const homeTeamGame = {
          gameId: newGame.gameId,
          currInoffChamp: homeTeamNewCurrChamp,
          serieId: data.serieId,
          seasonId: data.seasonId,
          women: game.women,
          ...data.homeTeamTeamGame,
        }
        await tx.insert(teamgames).values([homeTeamGame])

        const awayTeamNewCurrChamp =
          data.awayTeamTeamGame.win &&
          currInoffChamp === data.homeTeamId
            ? true
            : false

        const awayTeamGame = {
          gameId: newGame.gameId,
          currInoffChamp: awayTeamNewCurrChamp,
          serieId: data.serieId,
          seasonId: data.seasonId,
          women: game.women,
          ...data.awayTeamTeamGame,
        }
        await tx.insert(teamgames).values([awayTeamGame])
      })

      return { status: 200, message: 'Ny match inlagd.' }
    } catch (error) {
      catchError(error)
    }
  })
