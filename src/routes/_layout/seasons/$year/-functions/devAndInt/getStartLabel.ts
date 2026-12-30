import type { TableItems } from '@/lib/types/table'

type StartRow = Pick<TableItems, 'totalGames' | 'totalPoints'>

/**
 * What the teams bring with them into the serie. In most series that is nothing,
 * and an interval from the start is the same as one from the first match day.
 */
export const getStartLabel = (startTable: Array<StartRow>) => {
  if (startTable.some((row) => row.totalGames > 0)) return 'Tidigare matcher'
  if (startTable.some((row) => row.totalPoints !== 0)) return 'Bonuspoäng'
  return null
}
