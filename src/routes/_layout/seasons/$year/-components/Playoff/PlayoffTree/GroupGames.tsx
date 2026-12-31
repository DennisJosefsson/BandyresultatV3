import type { SeriesGamesV2 } from '@/lib/types/game'
import { Datum } from '@/components/Common/Date'

type GroupGamesProps = {
  games: Array<SeriesGamesV2>
}

const GroupGames = ({ games }: GroupGamesProps) => {
  return (
    <ul className="divide-y border-t">
      {games.map((game) => (
        <li
          key={game.gameId}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 px-3 py-2 text-sm font-medium"
        >
          <span>
            {game.home.shortName} – {game.away.shortName}
          </span>
          <span className="text-right font-semibold whitespace-nowrap">
            {game.played ? game.otResult || game.result : null}
          </span>
          <Datum className="text-xs font-normal text-muted-foreground">{game.date}</Datum>
          <span className="text-right text-xs font-normal text-muted-foreground">
            {game.penalties ? 'Straffar' : game.extraTime ? 'Förlängning' : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

export default GroupGames
