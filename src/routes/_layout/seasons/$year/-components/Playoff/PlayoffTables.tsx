import type { FinalAndBronze, PlayoffSeries, PlayoffTree as TreeData } from '@/lib/types/table'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import PlayoffTree from './PlayoffTree/PlayoffTree'
import PlayoffAsSeriesTables from './PlayoffAsSeriesTables'

type PlayoffTablesProps = {
  title: string
  finalGames: FinalAndBronze | null
  bronzeGames: FinalAndBronze | null
  playoffTree: Array<TreeData> | null
  isSharedTitle?: boolean
  playoffSeries: Array<PlayoffSeries> | null
}

/** The playoffs of a season or a cup. */
const PlayoffTables = ({ title, playoffSeries, ...tree }: PlayoffTablesProps) => {
  return (
    <div className="@container/records">
      <RecordPage title={title}>
        <PlayoffTree {...tree} />
        {playoffSeries ? <PlayoffAsSeriesTables playoffSeriesTables={playoffSeries} /> : null}
      </RecordPage>
    </div>
  )
}

export default PlayoffTables
