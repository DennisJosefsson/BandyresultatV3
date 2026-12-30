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

  const last = dates.length - 1

  const {
    value: range,
    change,
    commit,
  } = useDraft([start, end ?? last], (value) =>
    navigate({
      search: (prev) => ({ ...prev, start: value[0], end: value[1] }),
      resetScroll: false,
      // Going back leaves the page, instead of undoing each step.
      replace: true,
    }),
  )

  const currTable = getCurrentIntervalTable({ range, tables })
  if (!currTable) return null

  const [from, to] = range
  const isWholeSerie = from === 0 && to === last
  const options = getDateOptions(dates)

  return (
    <div className="@container/records">
      <RecordPage title={`Intervall ${serie.serieName}`}>
        <div className="flex flex-col gap-6">
          {dates.length < 2 ? null : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2 @2xl/records:flex-row @2xl/records:items-center @2xl/records:gap-4">
                <div className="flex flex-1 items-center gap-2">
                  <span className="w-9 shrink-0 text-sm font-medium @2xl/records:w-auto">Från</span>
                  <DateStepper
                    label="Från"
                    options={options}
                    value={from}
                    min={0}
                    max={to - 1}
                    onChange={(value) => commit([value, to])}
                  />
                </div>
                <div className="flex flex-1 items-center gap-2">
                  <span className="w-9 shrink-0 text-sm font-medium @2xl/records:w-auto">Till</span>
                  <DateStepper
                    label="Till"
                    options={options}
                    value={to}
                    min={from + 1}
                    max={last}
                    onChange={(value) => commit([from, value])}
                  />
                </div>
                <Button
                  variant="outline"
                  disabled={isWholeSerie}
                  onClick={() => commit([0, last])}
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
                onChange={change}
                onCommit={commit}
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

export default RangeData
