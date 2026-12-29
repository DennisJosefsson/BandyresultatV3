import type { HomeAndAwayTeamRecords, TeamRecord } from '@/lib/types/team'
import TeamLogo from '@/components/Common/TeamLogo'
import { RecordSection } from '@/components/Common/Records/RecordLayout'
import { Datum } from '@/components/Common/Date'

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
        <div key={list.title} className="min-w-0">
          <h3 className="mb-2 font-header text-sm font-semibold">{list.title}</h3>
          <ul className="divide-y border bg-card">
            {list.games.map((game) => (
              <GameRecord key={game.gameId} game={game} />
            ))}
          </ul>
        </div>
      ))}
    </RecordSection>
  )
}

function GameRecord({ game }: { game: TeamRecord }) {
  return (
    <li className="p-3 @sm/records:px-4">
      <div className="mb-2 flex justify-between gap-3 text-xs font-normal text-muted-foreground">
        <span>{game.serieName}</span>
        <Datum className="shrink-0">{game.date}</Datum>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          {[game.home, game.away].map((team) => (
            <div key={team.teamId} className="flex min-w-0 items-center gap-3">
              <TeamLogo
                logoId={team.logo.logoId}
                hasDark={team.logo.hasDark}
                size={64}
                className="size-5 shrink-0 object-scale-down"
              />
              <span className="min-w-0 text-sm font-semibold wrap-break-word">{team.name}</span>
            </div>
          ))}
        </div>
        <span className="shrink-0 font-header text-xl font-semibold whitespace-nowrap">
          {game.result}
        </span>
      </div>
    </li>
  )
}

export default GameRecords
