import type { GameItem } from '@/components/Common/Games/GameCard'
import { GameCard } from '@/components/Common/Games/GameCard'

export type GameListItem = GameItem

type GameListProps = {
  title: string
  games: Array<GameListItem>
  /** These teams get a star. */
  favTeams?: Array<number>
}

/** Games that share a record, without any order between them. */
export function GameList({ title, games, favTeams = [] }: GameListProps) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 font-header text-sm font-semibold">{title}</h3>
      <ul className="divide-y border bg-card">
        {games.map((game) => (
          <li key={game.gameId}>
            <GameCard game={game} favTeams={favTeams} />
          </li>
        ))}
      </ul>
    </div>
  )
}
