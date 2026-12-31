import type { SeriesGamesV2 } from '@/lib/types/game'
import { cn } from '@/lib/utils/utils'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { Datum } from '@/components/Common/Date'
import TeamRow from './TeamRow'
import { getFinalWinnerIds, getGoals } from '../../../-functions/playoff/getGroupScore'

type FinalCardProps = {
  title: string
  games: Array<SeriesGamesV2>
  /** The bronze game is smaller and has no champion. */
  isFinal?: boolean
  isSharedTitle?: boolean
}

/** Finals that ended in a draw were replayed, and show every game. */
const FinalCard = ({ title, games, isFinal = false, isSharedTitle = false }: FinalCardProps) => {
  const winnerIds = getFinalWinnerIds(games, isSharedTitle)

  return (
    <article className="h-full divide-y border bg-card">
      {games.length === 0 ? (
        <div className={cn('px-3 py-2.5', isFinal && '@xl/records:px-4')}>
          <Title title={title} isFinal={isFinal} />
          <p className="mt-1 text-xs font-normal text-muted-foreground">Inga matcher än</p>
        </div>
      ) : null}
      {games.map((game, index) => {
        const goals = getGoals(game)
        const isDecider = index === games.length - 1
        const note =
          isDecider && winnerIds.length === 2
            ? 'Finalen spelades inte om, och båda lagen räknas som segrare.'
            : toGameListItem({ ...game, serieName: title }).note
        const rows = [
          { team: game.home, teamId: game.homeTeamId, score: goals?.[0] ?? null },
          { team: game.away, teamId: game.awayTeamId, score: goals?.[1] ?? null },
        ]

        return (
          <div key={game.gameId} className="pb-1.5">
            <div
              className={cn(
                'flex flex-wrap items-baseline justify-between gap-x-3 px-3 pt-2.5 pb-1.5',
                isFinal && '@xl/records:px-4',
              )}
            >
              <Title title={index === 0 ? title : 'Omspel'} isFinal={isFinal} />
              <Datum className="text-xs font-normal text-muted-foreground">{game.date}</Datum>
            </div>
            {rows.map(({ team, teamId, score }) => (
              <TeamRow
                key={teamId}
                team={{ ...team, teamId }}
                score={score}
                outcome={
                  isDecider && winnerIds.length > 0
                    ? winnerIds.includes(teamId)
                      ? 'won'
                      : 'lost'
                    : undefined
                }
                isFinal={isFinal}
              />
            ))}
            {note ? (
              <p
                className={cn(
                  'px-3 py-1.5 text-xs font-normal text-muted-foreground',
                  isFinal && '@xl/records:px-4',
                )}
              >
                {note}
              </p>
            ) : null}
          </div>
        )
      })}
    </article>
  )
}

function Title({ title, isFinal }: { title: string; isFinal: boolean }) {
  return <h3 className={cn('font-header text-sm font-semibold', isFinal && 'text-lg')}>{title}</h3>
}

export default FinalCard
