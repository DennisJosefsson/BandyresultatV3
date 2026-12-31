import type { CompareBaseTable } from '@/lib/types/compare'
import { cn } from '@/lib/utils/utils'

type TableNumbers = CompareBaseTable

type TableRow = {
  key: string
  name: string
  numbers: TableNumbers
  isTotal?: boolean
}

export type TableGroup = {
  key: string
  title?: string
  rows: Array<TableRow>
}

const columns: Array<{ key: keyof TableNumbers; label: string; title: string }> = [
  { key: 'totalGames', label: 'M', title: 'Matcher' },
  { key: 'totalWins', label: 'V', title: 'Vinster' },
  { key: 'totalDraws', label: 'O', title: 'Oavgjorda' },
  { key: 'totalLost', label: 'F', title: 'Förluster' },
  { key: 'totalGoalsScored', label: 'GM', title: 'Gjorda mål' },
  { key: 'totalGoalsConceded', label: 'IM', title: 'Insläppta mål' },
  { key: 'totalGoalDifference', label: 'MS', title: 'Målskillnad' },
  { key: 'totalPoints', label: 'P', title: 'Poäng' },
]

/** Space between the last row of a group and the line below it. */
const groupSpacing = '[&:not(:last-child)>tr:last-child>*]:pb-4'

/** One team's results in several series, with a row for each. */
export function ResultTable({ groups }: { groups: Array<TableGroup> }) {
  return (
    <div className="border bg-card p-3 @max-[19rem]/records:px-2 @sm/records:p-4">
      {/* On phones, columns are as wide as their numbers need, to fit four digits. */}
      <table className="w-full text-sm tabular-nums @max-[19rem]/records:text-[11px] @md/records:table-fixed">
        <thead>
          <tr className="text-xs text-muted-foreground @max-[19rem]/records:text-[11px]">
            <th scope="col" className="hidden w-2/5 text-left font-normal @2xl/records:table-cell">
              Serie
            </th>
            {columns.map((column) => (
              <th key={column.key} scope="col" className="pb-1 text-right font-normal">
                <abbr title={column.title} className="no-underline">
                  {column.label}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.key} className={cn('border-t first-of-type:border-t-0', groupSpacing)}>
            {group.title ? (
              <tr>
                <th
                  colSpan={columns.length}
                  scope="colgroup"
                  className="pt-4 pb-1 text-left font-header text-sm font-semibold"
                >
                  {group.title}
                </th>
              </tr>
            ) : null}
            {group.rows.map(({ key, ...row }) => (
              <Rows key={key} {...row} />
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function Rows({ name, numbers, isTotal }: Omit<TableRow, 'key'>) {
  return (
    <>
      {/* On narrow screens, the name gets a row of its own above the numbers. */}
      <tr className="@2xl/records:hidden">
        <th
          colSpan={columns.length}
          scope="rowgroup"
          className={cn('pt-2 text-left text-sm font-normal', isTotal && 'font-semibold')}
        >
          {name}
        </th>
      </tr>
      <tr className={cn(isTotal && 'font-semibold')}>
        <th
          scope="row"
          className={cn(
            'hidden py-1.5 text-left font-normal @2xl/records:table-cell',
            isTotal && 'font-semibold',
          )}
        >
          {name}
        </th>
        {columns.map((column) => (
          <td
            key={column.key}
            className={cn(
              'pt-0.5 pb-2 text-right @2xl/records:py-1.5',
              column.key === 'totalPoints' && 'font-semibold',
            )}
          >
            {numbers[column.key]}
          </td>
        ))}
      </tr>
    </>
  )
}
