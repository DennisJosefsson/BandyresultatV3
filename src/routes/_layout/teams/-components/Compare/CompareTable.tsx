import type { CompareBaseTable, CompareCategoryData } from '@/lib/types/compare'
import { ResultTable } from '@/components/Common/Records/ResultTable'
import { toCategoryGroups } from '@/components/Common/Records/categoryGroups'

type CompareTableProps = {
  homeTeamName: string
  awayTeamName: string
  allData: Array<CompareBaseTable>
  categoryData: CompareCategoryData
}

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
      <ResultTable
        groups={[
          {
            key: 'all',
            rows: allData.map((numbers, index) => ({
              key: `all-${index}`,
              name: 'Alla matcher',
              numbers,
              isTotal: true,
            })),
          },
          ...toCategoryGroups(categoryData),
        ]}
      />
    </section>
  )
}

export default CompareTable
