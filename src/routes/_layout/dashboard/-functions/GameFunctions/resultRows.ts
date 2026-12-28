import type { zd } from '@/lib/utils/zod'
import type { getUnplayedGames } from './getUnplayedGames'
import { parseGameResult } from '../dataParsers/parseGameResults'

export type UnplayedGame = NonNullable<Awaited<ReturnType<typeof getUnplayedGames>>>[number]

export type ResultRow = Required<zd.input<typeof parseGameResult>>

/** Newest date first. Games on the same date keep their order. */
export const sortByDate = <T extends { date: string }>(games: Array<T>) =>
  [...games].sort((a, b) => b.date.localeCompare(a.date))

/** The values a game has in the form before anything is filled in. */
export const toResultRow = (
  game: Pick<
    UnplayedGame,
    | 'gameId'
    | 'result'
    | 'halftimeResult'
    | 'otResult'
    | 'date'
    | 'women'
    | 'homeTeamId'
    | 'awayTeamId'
    | 'penalties'
    | 'extraTime'
    | 'neutral'
  > & { home: { teamGameId: number }; away: { teamGameId: number } },
): ResultRow => ({
  gameId: game.gameId,
  result: game.result ?? '',
  halftimeResult: game.halftimeResult ?? '',
  otResult: game.otResult ?? '',
  date: game.date,
  women: game.women,
  homeTeamId: game.homeTeamId,
  awayTeamId: game.awayTeamId,
  penalties: game.penalties ?? false,
  extraTime: game.extraTime ?? false,
  neutral: game.neutral ?? false,
  homeTeamGameId: game.home.teamGameId,
  awayTeamGameId: game.away.teamGameId,
})

const editable = [
  'result',
  'halftimeResult',
  'otResult',
  'date',
  'penalties',
  'extraTime',
  'neutral',
] as const

/** The rows that differ from how they started, with their place in the form. */
export const getChangedRows = (rows: Array<ResultRow>, initialRows: Array<ResultRow>) =>
  rows.flatMap((row, index) =>
    editable.some((field) => row[field] !== initialRows[index]?.[field]) ? [{ row, index }] : [],
  )

/** Errors by field name for the changed rows. Untouched rows may be empty. */
export const getRowErrors = (rows: Array<ResultRow>, initialRows: Array<ResultRow>) => {
  const errors: Record<string, { message: string }> = {}

  for (const { row, index } of getChangedRows(rows, initialRows)) {
    const { error } = parseGameResult.safeParse(row)
    for (const issue of error?.issues ?? []) {
      const field = String(issue.path[0])
      errors[`gameArray[${index}].${field}`] ??= {
        message: field === 'result' && row.result === '' ? 'Resultat saknas.' : issue.message,
      }
    }
  }

  return errors
}
