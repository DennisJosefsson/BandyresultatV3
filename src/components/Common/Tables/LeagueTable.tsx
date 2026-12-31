import { useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, StarIcon } from 'lucide-react'
import { cn } from '@/lib/utils/utils'
import { useCookies } from '@/lib/contexts/cookieContext'
import TeamLogo from '@/components/Common/TeamLogo'
import type { LeagueTableKey, LeagueTableRow } from './leagueTableSort'
import { defaultSort, nextSort, sortLeagueTable } from './leagueTableSort'

/** The columns that take turns when there is no room for all of them. */
type ColumnView = 'games' | 'goals'

type Column = {
  key: LeagueTableKey
  label: string
  title: string
  /** Always shown if left out. */
  view?: ColumnView
}

const seasonsColumn: Column = { key: 'totalSeasons', label: 'S', title: 'Säsonger' }

const baseColumns: Array<Column> = [
  { key: 'totalGames', label: 'M', title: 'Matcher' },
  { key: 'totalWins', label: 'V', title: 'Vinster', view: 'games' },
  { key: 'totalDraws', label: 'O', title: 'Oavgjorda', view: 'games' },
  { key: 'totalLost', label: 'F', title: 'Förluster', view: 'games' },
  { key: 'totalGoalsScored', label: 'GM', title: 'Gjorda mål', view: 'goals' },
  { key: 'totalGoalsConceded', label: 'IM', title: 'Insläppta mål', view: 'goals' },
  { key: 'totalGoalDifference', label: 'MS', title: 'Målskillnad', view: 'goals' },
  { key: 'totalPoints', label: 'P', title: 'Poäng' },
]

type LeagueTableProps = {
  rows: Array<LeagueTableRow>
  /** Adds the number of seasons, for marathon tables. */
  showSeasons?: boolean
  /** Adds arrows for teams that have gained or lost places. */
  showMovement?: boolean
  /** The positions to draw a line below, such as the last one to reach the playoffs. */
  dividers?: Array<number> | null
  /** The team the page is about. Its row is highlighted. */
  currentTeamId?: number
}

/**
 * A league table that can be sorted by any of its numbers. It adapts to the
 * width of its container, so it can share a page with other content. It is
 * made to be readable on screens down to 256 px, with short team names.
 */
export function LeagueTable({
  rows,
  showSeasons = false,
  showMovement = false,
  dividers,
  currentTeamId,
}: LeagueTableProps) {
  const [sort, setSort] = useState(defaultSort)
  const [view, setView] = useState<ColumnView>('goals')
  const { favTeams } = useCookies()

  const columns = showSeasons ? [seasonsColumn, ...baseColumns] : baseColumns
  const visibility = (column: Column) =>
    column.view && column.view !== view ? 'hidden @2xl/table:table-cell' : undefined

  // The lines and arrows belong to positions in the league, not to any other order.
  const isLeagueOrder = sort.key === defaultSort.key && sort.direction === defaultSort.direction
  const hasDividerAbove = (index: number) =>
    index > 0 && isLeagueOrder && Boolean(dividers?.includes(index))

  const switchView = () => {
    setView(view === 'goals' ? 'games' : 'goals')
    // Never leave the table sorted by a column that is now hidden.
    if (columns.some((column) => column.key === sort.key && column.view === view)) {
      setSort(defaultSort)
    }
  }

  if (rows.length === 0) {
    return <p className="border bg-card p-4 text-sm">Inga resultat.</p>
  }

  return (
    <div className="@container/table">
      <div className="border bg-card">
        <table className="w-full table-fixed text-xs tabular-nums @max-[19rem]/table:text-[11px] @2xl/table:text-sm">
          {/* Stays in view below the page header. */}
          <thead className="sticky top-(--header-height) z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]">
            <tr>
              <th scope="col" className="w-8 @max-[19rem]/table:w-5 @2xl/table:w-12">
                <span className="sr-only">Placering</span>
              </th>
              {showMovement ? (
                <th scope="col" className="w-5 p-0 @max-[19rem]/table:w-4 @2xl/table:w-7">
                  <span className="sr-only">Sedan förra matchdagen</span>
                </th>
              ) : null}
              <th
                scope="col"
                className="w-[27%] pl-2 text-left @max-[19rem]/table:w-11 @max-[19rem]/table:pl-1 @min-[22rem]/table:w-[32%] @2xl/table:pl-3"
              >
                <span className="sr-only">Lag</span>
                <button
                  type="button"
                  onClick={switchView}
                  className="border px-2 py-1 text-xs font-medium whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring @max-[19rem]/table:-ml-4 @max-[19rem]/table:px-1 @max-[19rem]/table:text-[11px] @2xl/table:hidden"
                >
                  <span className="hidden @min-[22rem]/table:inline">
                    Visa {view === 'goals' ? 'resultat' : 'mål'}
                  </span>
                  <span className="@min-[22rem]/table:hidden">
                    {view === 'goals' ? 'Resultat' : 'Mål'}
                  </span>
                </button>
              </th>
              {columns.map((column) => {
                const isSorted = sort.key === column.key
                const SortIcon = sort.direction === 'desc' ? ArrowDown : ArrowUp
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      isSorted
                        ? sort.direction === 'desc'
                          ? 'descending'
                          : 'ascending'
                        : undefined
                    }
                    className={cn(
                      'p-0',
                      column.key === 'totalSeasons' &&
                        'w-5 @max-[19rem]/table:w-4.5 @2xl/table:w-auto',
                      visibility(column),
                    )}
                  >
                    <button
                      type="button"
                      title={column.title}
                      aria-label={column.title}
                      onClick={() => setSort(nextSort(sort, column.key))}
                      className={cn(
                        'flex w-full items-center justify-end gap-0.5 py-2.5 text-xs font-normal text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset @max-[19rem]/table:text-[11px]',
                        isSorted && 'font-semibold text-foreground',
                      )}
                    >
                      {isSorted ? <SortIcon className="size-3 shrink-0" aria-hidden /> : null}
                      {column.label}
                    </button>
                  </th>
                )
              })}
              {/* Space at the end of the rows, so that their background reaches the edge. */}
              <td aria-hidden className="w-2 p-0 @max-[19rem]/table:w-1 @2xl/table:w-4" />
            </tr>
          </thead>
          <tbody>
            {sortLeagueTable(rows, sort).map((row, index) => {
              const { team } = row
              const isFavourite = favTeams.includes(team.teamId)
              return (
                <tr
                  key={team.teamId}
                  aria-current={team.teamId === currentTeamId ? 'true' : undefined}
                  className={cn(
                    'border-t first:border-t-0 hover:bg-muted/50',
                    team.teamId === currentTeamId &&
                      'bg-record text-record-foreground hover:bg-record',
                    hasDividerAbove(index) && 'border-t-2 border-t-foreground',
                  )}
                >
                  <td className="text-right font-semibold">{index + 1}</td>
                  {showMovement ? (
                    <td className="p-0">
                      <Movement direction={isLeagueOrder ? row.arrowDirection : null} />
                    </td>
                  ) : null}
                  <th
                    scope="row"
                    className={cn(
                      'py-2 pl-2 text-left font-medium @max-[19rem]/table:pl-1 @2xl/table:pl-3',
                      isFavourite && 'font-semibold',
                    )}
                  >
                    <div className="flex items-center gap-2 @2xl/table:gap-3">
                      <TeamLogo
                        size={64}
                        logoId={team.logo.logoId}
                        hasDark={team.logo.hasDark}
                        className="hidden size-5 shrink-0 object-scale-down @min-[22rem]/table:block @2xl/table:size-6"
                      />
                      <span className="hidden truncate @max-[19rem]/table:inline">
                        {team.shortName}
                      </span>
                      <span className="truncate @max-[19rem]/table:hidden @2xl/table:hidden">
                        {team.casualName}
                      </span>
                      <span className="hidden truncate @2xl/table:inline">{team.name}</span>
                      {isFavourite ? (
                        <StarIcon
                          aria-label="Favoritlag"
                          className="-ml-1 size-3 shrink-0 @max-[19rem]/table:sr-only"
                        />
                      ) : null}
                    </div>
                  </th>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'text-right font-normal',
                        sort.key === column.key && 'font-semibold',
                        visibility(column),
                      )}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                  <td aria-hidden />
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Movement({ direction }: { direction: LeagueTableRow['arrowDirection'] }) {
  if (!direction) return null
  const isUp = direction === 'up'
  const Icon = isUp ? ArrowUpRight : ArrowDownRight
  return (
    <Icon
      aria-label={isUp ? 'Upp' : 'Ned'}
      className={cn(
        'ml-auto size-3.5 @2xl/table:size-4',
        isUp ? 'text-green-700 dark:text-green-400' : 'text-destructive',
      )}
    />
  )
}
