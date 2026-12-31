import { StarIcon } from 'lucide-react'
import type { Game } from '@/lib/types/game'
import { cn } from '@/lib/utils/utils'
import { useCookies } from '@/lib/contexts/cookieContext'
import { Datum } from '@/components/Common/Date'

type DevelopmentGame = Omit<Game, 'season'>

type DevelopmentGamesListProps = {
  date: string
  games: Array<DevelopmentGame>
}

/** The games of one match day, with one line for each to leave room for the table. */
const DevelopmentGamesList = ({ date, games }: DevelopmentGamesListProps) => {
  return (
    <div className="min-w-0">
      <h2 className="mb-3 font-header text-lg font-semibold">
        <Datum>{date}</Datum>
      </h2>
      {games.length > 0 ? (
        <ul className="divide-y border bg-card text-xs font-normal @sm/dev:text-sm">
          {games.map((game) => (
            <li
              key={game.gameId}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 px-2 py-2 @sm/dev:px-3"
            >
              <TeamName teamId={game.homeTeamId} name={game.home.casualName} />
              <TeamName teamId={game.awayTeamId} name={game.away.casualName} />
              <span className="min-w-8 text-right font-semibold whitespace-nowrap tabular-nums">
                {game.result}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm font-normal">Inga matcher spelade än.</p>
      )}
    </div>
  )
}

function TeamName({ teamId, name }: { teamId: number; name: string }) {
  const { favTeams } = useCookies()
  const isFavourite = favTeams.includes(teamId)
  return (
    <span className={cn('flex min-w-0 items-center gap-1', isFavourite && 'font-semibold')}>
      <span className="truncate">{name}</span>
      {isFavourite ? <StarIcon aria-label="Favoritlag" className="size-3 shrink-0" /> : null}
    </span>
  )
}

export default DevelopmentGamesList
