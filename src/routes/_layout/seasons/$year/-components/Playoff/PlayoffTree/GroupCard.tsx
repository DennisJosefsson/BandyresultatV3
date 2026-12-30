import { ChevronDownIcon } from 'lucide-react'
import type { PlayoffGroup } from '@/lib/types/table'
import { DayAndMonth } from '@/components/Common/Date'
import TeamRow from './TeamRow'
import GroupGames from './GroupGames'
import { getGroupScore, getTotalGoals } from '../../../-functions/playoff/getGroupScore'

type GroupCardProps = {
  group: PlayoffGroup
  winnerId: number | null
}

const GroupCard = ({ group, winnerId }: GroupCardProps) => {
  if (group.games.length === 0) {
    return (
      <article className="h-full border bg-card px-3 py-2.5">
        <h3 className="font-header text-sm font-semibold">{group.serieName}</h3>
        <p className="mt-1 text-xs font-normal text-muted-foreground">Inga matcher än</p>
      </article>
    )
  }

  return (
    <article className="h-full border bg-card">
      {/* The shared name closes the card that was open before. */}
      <details name="playoff-games" className="group">
        <summary className="block cursor-pointer list-none pb-2 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <h3 className="px-3 pt-2.5 pb-1 font-header text-sm font-semibold">{group.serieName}</h3>
          {group.groupArray.map(({ team, winCount }) => (
            <TeamRow
              key={team.teamId}
              team={team}
              score={getGroupScore(group, { teamId: team.teamId, winCount })}
              outcome={winnerId ? (team.teamId === winnerId ? 'won' : 'lost') : undefined}
            />
          ))}
          <div className="flex items-center justify-between gap-2 px-3 pt-1 text-xs font-normal text-muted-foreground">
            <Status group={group} />
            <ChevronDownIcon aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
          </div>
        </summary>
        <GroupGames games={group.games} />
      </details>
    </article>
  )
}

/** What is left to play, or how much was played. */
function Status({ group }: { group: PlayoffGroup }) {
  const { games } = group
  const nextGame = games.find((game) => !game.played)

  if (nextGame) {
    return (
      <span>
        {games.some((game) => game.played) ? 'Nästa match ' : 'Första match '}
        <DayAndMonth>{nextGame.date}</DayAndMonth>
      </span>
    )
  }

  const totalGoals = getTotalGoals(group)
  return (
    <span>
      {games.length === 1 ? '1 match' : `${games.length} matcher`}
      {totalGoals ? `, ${totalGoals} totalt` : null}
    </span>
  )
}

export default GroupCard
