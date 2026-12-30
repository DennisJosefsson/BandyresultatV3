import { Navigate, getRouteApi } from '@tanstack/react-router'
import type { ReturnDevDataTableItem } from '@/lib/types/table'
import type { Serie } from '@/lib/types/serie'
import type { Game } from '@/lib/types/game'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import DevelopmentGamesList from './DevelopmentGamesList'
import DevelopmentClicker from './DevelopmentClicker'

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
  const index = route.useSearch({ select: (s) => s.index })
  if (index >= dates.length) {
    return (
      <Navigate
        to="."
        params={(prev) => ({ ...prev })}
        search={(prev) => ({ ...prev, index: 0 })}
      />
    )
  }
  return (
    <div className="@container/records">
      <RecordPage title={`Utveckling ${serie.serieName}`}>
        <div className="@container/dev">
          <DevelopmentClicker dates={dates} />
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
