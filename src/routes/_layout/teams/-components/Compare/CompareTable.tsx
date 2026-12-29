import type { CompareBaseTable, CompareCategoryData } from '@/lib/types/compare'
import { cn } from '@/lib/utils/utils'

type CompareTableProps = {
  homeTeamName: string
  awayTeamName: string
  allData: Array<CompareBaseTable>
  categoryData: CompareCategoryData
}

const columns: Array<{ key: keyof CompareBaseTable; label: string; title: string }> = [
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

/** The games in total and per division, from the home team's perspective. */
const CompareTable = ({ homeTeamName, awayTeamName, allData, categoryData }: CompareTableProps) => {
  return (
    <section>
      <h2 className="font-header text-lg font-semibold @3xl/records:text-xl">
        Tabell per division och serie
      </h2>
      <p className="mt-1 mb-4 text-sm font-normal text-muted-foreground">
        För {homeTeamName} med {awayTeamName} som motståndare.
      </p>
      <div className="border bg-card p-3 @sm/records:p-4">
        <table className="w-full table-fixed text-sm tabular-nums">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th
                scope="col"
                className="hidden w-2/5 text-left font-normal @2xl/records:table-cell"
              >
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
          <tbody className={groupSpacing}>
            {allData.map((row, index) => (
              <Rows key={index} name="Alla matcher" row={row} isTotal />
            ))}
          </tbody>
          {categoryData.map((division) => (
            <tbody key={division.division} className={cn('border-t', groupSpacing)}>
              <tr>
                <th
                  colSpan={columns.length}
                  scope="colgroup"
                  className="pt-4 pb-1 text-left font-header font-semibold"
                >
                  {division.divisionName}
                </th>
              </tr>
              {division.tables.flatMap((category) =>
                category.tables.map((row, index) => (
                  <Rows
                    key={`${category.category}-${index}`}
                    name={category.categoryName}
                    row={row}
                  />
                )),
              )}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}

function Rows({ name, row, isTotal }: { name: string; row: CompareBaseTable; isTotal?: boolean }) {
  return (
    <>
      {/* On narrow screens, the name gets a row of its own above the numbers. */}
      <tr className="@2xl/records:hidden">
        <th
          colSpan={columns.length}
          scope="rowgroup"
          className={cn('pt-2 text-left font-normal', isTotal && 'font-semibold')}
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
            {row[column.key]}
          </td>
        ))}
      </tr>
    </>
  )
}

export default CompareTable
