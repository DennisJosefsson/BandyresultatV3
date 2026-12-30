import { getRouteApi } from '@tanstack/react-router'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import type { Serie } from '@/lib/types/serie'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Button } from '@/components/base/ui/button'
import { useDraft } from '../shared/dates/useDraft'
import { getDateOptions } from '../shared/dates/getDateOptions'
import { DateStepper } from '../shared/dates/DateStepper'
import { DateSlider } from '../shared/dates/DateSlider'
import { getStartLabel } from '../../-functions/devAndInt/getStartLabel'
import { getCurrentIntervalTable } from '../../-functions/devAndInt/getCurrentIntervalTable'

const route = getRouteApi('/_layout/seasons/$year/$group/interval')

type RangeDataProps = {
  tables: Array<{
    date: string
    table: Array<ReturnDevDataTableItem>
  }>
  serie: Serie
  dates: Array<string>
}

const RangeData = ({
  tables,

  serie,
  dates,
}: RangeDataProps) => {
  const navigate = route.useNavigate()
  const start = route.useSearch({ select: (s) => s.start })
  const end = route.useSearch({ select: (s) => s.end })

  // The first date is the day before the first games. It is only worth choosing
  // when the teams have something with them from the start.
  const startLabel = getStartLabel(tables[0].table)
  const first = startLabel ? 0 : 1
  const last = dates.length - 1

  const {
    value: range,
    change,
    commit,
  } = useDraft([Math.max(start, first), end ?? last], (value) =>
    navigate({
      search: (prev) => ({
        ...prev,
        // The whole serie has no end, so that it keeps up with new games.
        start: value[0] === first ? 0 : value[0],
        end: value[1] === last ? undefined : value[1],
      }),
      resetScroll: false,
      // Going back leaves the page, instead of undoing each step.
      replace: true,
    }),
  )

  const [from, to] = range
  const isWholeSerie = from === first && to === last
  const options = getDateOptions(dates, startLabel ?? undefined)

  const currTable = getCurrentIntervalTable({ range: [from === first ? 0 : from, to], tables })
  if (!currTable) return null

  return (
    <div className="@container/records">
      <RecordPage title={`Intervall ${serie.serieName}`}>
        <div className="flex flex-col gap-6">
          {last <= first ? null : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2 @2xl/records:flex-row @2xl/records:items-center @2xl/records:gap-4">
                <div className="flex flex-1 items-center gap-2 @max-[19rem]/records:flex-col @max-[19rem]/records:items-stretch @max-[19rem]/records:gap-1">
                  <span className="w-9 shrink-0 text-sm font-medium @2xl/records:w-auto">Från</span>
                  <DateStepper
                    label="Från"
                    options={options}
                    value={from}
                    min={first}
                    max={to}
                    onChange={(value) => commit([value, to])}
                  />
                </div>
                <div className="flex flex-1 items-center gap-2 @max-[19rem]/records:flex-col @max-[19rem]/records:items-stretch @max-[19rem]/records:gap-1">
                  <span className="w-9 shrink-0 text-sm font-medium @2xl/records:w-auto">Till</span>
                  <DateStepper
                    label="Till"
                    options={options}
                    value={to}
                    min={Math.max(from, 1)}
                    max={last}
                    onChange={(value) => commit([from, value])}
                  />
                </div>
                <Button
                  variant="outline"
                  disabled={isWholeSerie}
                  onClick={() => commit([first, last])}
                  className="h-10 bg-card text-sm"
                >
                  Hela serien
                </Button>
              </div>
              <DateSlider
                dates={dates}
                options={options}
                labels={['Från', 'Till']}
                value={range}
                min={first}
                onChange={(value) => change(withGames(value))}
                onCommit={(value) => commit(withGames(value))}
              />
            </div>
          )}

          <SerieTable
            rows={currTable.table}
            dividers={serie.serieStructure}
            comment={serie.comment}
            emptyText="Inga tabeller."
          />
        </div>
      </RecordPage>
    </div>
  )
}

/** There is no table for the start alone, as no games have been played. */
const withGames = ([from, to]: Array<number>) => [from, Math.max(to, 1)]

export default RangeData
