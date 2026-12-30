import { cn } from '@/lib/utils/utils'
import { useCookies } from '@/lib/contexts/cookieContext'
import { Datum } from '@/components/Common/Date'
import type { GameItem } from './GameCard'
import { groupByDate } from './groupByDate'
import { GameCard } from './GameCard'

type GameCardsProps = {
  games: Array<GameItem>
  showSerie?: boolean
  showDate?: boolean
  /** Side by side where there is room. Turn off when the list shares the page. */
  wide?: boolean
}

/** Needs a parent with `@container/records`. */
export function GameCards({ games, showSerie, showDate, wide = true }: GameCardsProps) {
  const { favTeams } = useCookies()
  return (
    <ul
      className={cn(
        'grid grid-cols-1 gap-2',
        wide && '@2xl/records:grid-cols-2 @5xl/records:grid-cols-3',
      )}
    >
      {games.map((game) => (
        <li key={game.gameId} className="border bg-card">
          <GameCard game={game} favTeams={favTeams} showSerie={showSerie} showDate={showDate} />
        </li>
      ))}
    </ul>
  )
}

/** Games in date order, with the date as a heading for each match day. */
export function GamesByDate({ games, ...props }: Omit<GameCardsProps, 'showDate'>) {
  return (
    <div className="flex flex-col gap-6">
      {groupByDate(games).map((day) => (
        <section key={day.date}>
          <h3 className="mb-2 font-header text-sm font-semibold">
            <Datum>{day.date}</Datum>
          </h3>
          <GameCards games={day.games} showDate={false} {...props} />
        </section>
      ))}
    </div>
  )
}
