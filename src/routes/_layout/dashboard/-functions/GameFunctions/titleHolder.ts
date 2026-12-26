import type { db } from '@/db'

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/**
 * The team that was unofficial champion before the given game, or null. Pass
 * gameId for a stored game, so that a title taken in it does not count.
 */
export const findTitleHolder = async (
  tx: Transaction,
  { women, date, gameId }: { women: boolean; date: string; gameId?: number },
) => {
  const lastTitle = await tx.query.teamgames.findFirst({
    columns: { teamId: true },
    where: (table, { and, eq, lt, ne }) =>
      and(
        eq(table.currInoffChamp, true),
        eq(table.women, women),
        lt(table.date, date),
        gameId === undefined ? undefined : ne(table.gameId, gameId),
      ),
    orderBy: (table, { desc }) => desc(table.date),
  })

  return lastTitle?.teamId ?? null
}

/** The champion loses the title in any lost game, also in overtime or on penalties. */
export const takesTitle = (
  teamGame: { opponentId: number; win: boolean; otWin: boolean | null },
  titleHolder: number | null,
) => teamGame.opponentId === titleHolder && (teamGame.win || teamGame.otWin === true)
