import type { HomeAndAwayTeamRecords } from '@/lib/types/team'
import { RecordSection } from '@/components/Common/Records/RecordLayout'
import { GameList } from '@/components/Common/Records/GameList'

type GameRecordsProps = {
  title: string
  records: HomeAndAwayTeamRecords | undefined
}

const GameRecords = ({ title, records }: GameRecordsProps) => {
  if (!records) return null

  const lists = [
    { title: 'Flest gjorda mål', games: records.maxScored ?? [] },
    { title: 'Flest insläppta mål', games: records.maxConceded ?? [] },
    { title: 'Största vinst', games: records.maxGoalDifference ?? [] },
    { title: 'Största förlust', games: records.minGoalDifference ?? [] },
    { title: 'Flest mål totalt', games: records.maxTotalGoals ?? [] },
    { title: 'Minst mål totalt', games: records.minTotalGoals ?? [] },
  ].filter((list) => list.games.length > 0)

  if (lists.length === 0) return null

  return (
    <RecordSection title={title}>
      {lists.map((list) => (
        <GameList key={list.title} {...list} />
      ))}
    </RecordSection>
  )
}

export default GameRecords
