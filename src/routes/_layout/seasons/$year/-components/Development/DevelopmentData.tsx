import { Navigate, getRouteApi } from '@tanstack/react-router'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import type { Serie } from '@/lib/types/serie'
import type { Game } from '@/lib/types/game'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import DevelopmentGamesList from './DevelopmentGamesList'
import { useDraft } from '../shared/dates/useDraft'
import { getDateOptions } from '../shared/dates/getDateOptions'
import { DateStepper } from '../shared/dates/DateStepper'
import { DateSlider } from '../shared/dates/DateSlider'

const route = getRouteApi('/_layout/seasons/$year/$group/development')

type DevelopmentDataProps = {
  tables: Array<{
    date: string
    table: Array<ReturnDevDataTableItem>
  }>
  games: Array<{
    date: string
    games: Array<Omit<Game, 'season'>>
  }>
  serie: Serie
  dates: Array<string>
}

const DevelopmentData = ({ tables, games, serie, dates }: DevelopmentDataProps) => {
  const navigate = route.useNavigate()
  const savedIndex = route.useSearch({ select: (s) => s.index })
  const {
    value: index,
    change,
    commit,
  } = useDraft(savedIndex, (value) =>
    navigate({
      search: (prev) => ({ ...prev, index: value }),
      resetScroll: false,
      // Going back leaves the page, instead of undoing each step.
      replace: true,
    }),
  )

  if (index < 0 || index >= dates.length) {
    return (
      <Navigate
        to="."
        params={(prev) => ({ ...prev })}
        search={(prev) => ({ ...prev, index: 0 })}
      />
    )
  }

  const options = getDateOptions(dates)

  return (
    <div className="@container/records">
      <RecordPage title={`Utveckling ${serie.serieName}`}>
        <div className="@container/dev">
          {dates.length < 2 ? null : (
            <div className="grid grid-cols-1 gap-3 @2xl/dev:grid-cols-[18rem_1fr] @2xl/dev:gap-6">
              <DateStepper
                label="Matchdag"
                options={options}
                value={index}
                min={0}
                max={dates.length - 1}
                onChange={commit}
              />
              <DateSlider
                dates={dates}
                options={options}
                labels={['Matchdag']}
                value={[index]}
                onChange={([value]) => change(value)}
                onCommit={([value]) => commit(value)}
              />
            </div>
          )}
          {/* Side by side only where the table has room for all its columns. */}
          <div className="mt-6 grid grid-cols-1 gap-6 @min-[61.5rem]/dev:grid-cols-[18rem_1fr]">
            <DevelopmentGamesList date={games[index].date} games={games[index].games} />
            <div className="min-w-0 @min-[61.5rem]/dev:mt-10">
              <SerieTable
                rows={tables[index].table}
                dividers={serie.serieStructure}
                comment={serie.comment}
                emptyText="Inga tabeller."
                showMovement
              />
            </div>
          </div>
        </div>
      </RecordPage>
    </div>
  )
}

export default DevelopmentData
