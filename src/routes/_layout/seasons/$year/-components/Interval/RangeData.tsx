import { getRouteApi } from '@tanstack/react-router'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import type { Serie } from '@/lib/types/serie'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Slider } from '@/components/base/ui/slider'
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

  const range = [start, end ?? dates.length - 1]

  const valueChange = (value: Array<number>) => {
    navigate({
      search: (prev) => ({
        ...prev,
        start: value[0],
        end: value[1],
      }),
      resetScroll: false,
    })
  }

  const currTable = getCurrentIntervalTable({
    range,
    tables: tables,
  })
  if (!currTable) return null

  return (
    <div className="@container/records">
      <RecordPage title={`Intervall ${serie.serieName}`}>
        <div className="flex flex-col gap-4">
          {dates.length < 2 ? null : (
            <div className="flex flex-col gap-1 px-2">
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <span>{currTable.startDate}</span>
                <span>{currTable.endDate}</span>
              </div>
              <Slider
                value={range}
                onValueChange={(value) => valueChange(value as Array<number>)}
                minStepsBetweenValues={1}
                min={0}
                max={dates.length - 1}
                orientation="horizontal"
                // Höjden sätts explicit med "h-1" på track i slider.tsx för att synas.
              />
              <div className="flex w-full flex-row justify-between px-1">
                {dates.map((d) => (
                  <span key={d}>'</span>
                ))}
              </div>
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
