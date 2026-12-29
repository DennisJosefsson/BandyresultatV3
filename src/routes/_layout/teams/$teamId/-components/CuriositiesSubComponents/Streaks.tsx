import type { TeamSeasonStats } from '@/lib/types/team'
import type { RecordRow } from '@/components/Common/Records/RecordList'
import { RecordList } from '@/components/Common/Records/RecordList'
import { RecordSection } from '@/components/Common/Records/RecordLayout'
import { gameStreakRows, seasonStreakRows } from './streakRows'

type StreakList = { title: string; rows: Array<RecordRow> }

const Streaks = ({ stats }: { stats: TeamSeasonStats }) => {
  return (
    <>
      <StreakSection
        title="Säsonger i rad"
        lists={[
          { title: 'Slutspel', rows: seasonStreakRows(stats.playoffStreaks ?? []) },
          { title: 'Finaler', rows: seasonStreakRows(stats.finalStreaks ?? []) },
          { title: 'Finalvinster', rows: seasonStreakRows(stats.finalWinStreaks ?? []) },
        ]}
      />
      <StreakSection
        title="Matcher i rad"
        lists={[
          { title: 'Utan förlust', rows: gameStreakRows(stats.unbeatenStreaks ?? []) },
          { title: 'Med vinst', rows: gameStreakRows(stats.winStreaks ?? []) },
          { title: 'Med oavgjort', rows: gameStreakRows(stats.drawStreaks ?? []) },
          { title: 'Med förlust', rows: gameStreakRows(stats.losingStreaks ?? []) },
          { title: 'Utan seger', rows: gameStreakRows(stats.noWinStreaks ?? []) },
        ]}
      />
    </>
  )
}

/** Leaves out the lists that are empty, and itself if they all are. */
function StreakSection({ title, lists }: { title: string; lists: Array<StreakList> }) {
  const listsWithRows = lists.filter((list) => list.rows.length > 0)
  if (listsWithRows.length === 0) return null

  return (
    <RecordSection title={title}>
      {listsWithRows.map((list) => (
        <RecordList key={list.title} {...list} />
      ))}
    </RecordSection>
  )
}

export default Streaks
