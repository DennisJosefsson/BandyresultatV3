import type { PlayoffSeries } from '@/lib/types/table'
import { SerieTable } from '@/components/Common/Tables/SerieTable'

type PlayoffAsSeriesTablesProps = {
  playoffSeriesTables: Array<PlayoffSeries>
}

const PlayoffAsSeriesTables = ({ playoffSeriesTables }: PlayoffAsSeriesTablesProps) => {
  if (!playoffSeriesTables) return null
  if (playoffSeriesTables.length === 0) {
    return <p className="text-sm">Slutspelstabeller saknas för denna säsong.</p>
  }

  return (
    <div className="mt-4 mb-6 flex max-w-7xl flex-col gap-10">
      {playoffSeriesTables.map((serie) => (
        <SerieTable
          key={serie.serieId}
          name={serie.serieName}
          rows={serie.groupArray}
          dividers={serie.serieStructure}
          comment={serie.comment}
          emptyText="Finns ingen tabell för denna grupp än."
        />
      ))}
    </div>
  )
}

export default PlayoffAsSeriesTables
