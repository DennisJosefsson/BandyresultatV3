import type { TeamBaseWithLogo } from '@/lib/types/team'
import type { TableItems } from '@/lib/types/table'

export type LeagueTableRow = TableItems & {
  team: TeamBaseWithLogo
  /** Only in marathon tables. */
  totalSeasons?: number
  /** Whether the team has gained or lost places since the match day before. */
  arrowDirection?: 'up' | 'down' | null
}

export type LeagueTableKey = keyof TableItems | 'totalSeasons'

export type LeagueTableSort = {
  key: LeagueTableKey
  direction: 'asc' | 'desc'
}

/** The order of a league table. */
export const defaultSort: LeagueTableSort = { key: 'totalPoints', direction: 'desc' }

/** Decide the order of teams that are equal in the chosen column. */
const tieBreakers: Array<LeagueTableKey> = [
  'totalPoints',
  'totalGoalDifference',
  'totalGoalsScored',
]

export function sortLeagueTable<T extends LeagueTableRow>(
  rows: Array<T>,
  { key, direction }: LeagueTableSort,
): Array<T> {
  const value = (row: T, column: LeagueTableKey) => row[column] ?? 0

  return rows.toSorted((a, b) => {
    const difference = value(a, key) - value(b, key)
    if (difference !== 0) return direction === 'asc' ? difference : -difference

    for (const column of tieBreakers) {
      const tieDifference = value(b, column) - value(a, column)
      if (tieDifference !== 0) return tieDifference
    }
    return a.team.casualName.localeCompare(b.team.casualName, 'sv')
  })
}

/** Highest first on the first click, then the other way around. */
export function nextSort(current: LeagueTableSort, key: LeagueTableKey): LeagueTableSort {
  const isReversed = current.key === key && current.direction === 'desc'
  return { key, direction: isReversed ? 'asc' : 'desc' }
}
