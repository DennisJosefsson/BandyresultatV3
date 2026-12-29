import type { ReactNode } from 'react'
import { StarIcon } from 'lucide-react'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import TeamLogo from '@/components/Common/TeamLogo'
import { getSerieLabel } from '@/lib/utils/getSerieLabel'
import { Datum } from '@/components/Common/Date'

type GameTeam = Pick<TeamBaseWithLogo, 'teamId' | 'name' | 'logo'>

export type GameListItem = {
  gameId: number
  date: string
  serieName: string
  home: GameTeam
  away: GameTeam
  result: string | null
  /** Shown below the result. */
  resultDetail?: ReactNode
  /** Shown below the game. */
  note?: ReactNode
}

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
          <Game key={game.gameId} game={game} favTeams={favTeams} />
        ))}
      </ul>
    </div>
  )
}

function Game({ game, favTeams }: { game: GameListItem; favTeams: Array<number> }) {
  return (
    <li className="p-3 @sm/records:px-4">
      <div className="mb-2 flex justify-between gap-3 text-xs font-normal text-muted-foreground">
        <span>{getSerieLabel(game.serieName)}</span>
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
              {favTeams.includes(team.teamId) ? (
                <StarIcon aria-label="Favoritlag" className="-ml-1 size-3 shrink-0" />
              ) : null}
            </div>
          ))}
        </div>
        <div className="shrink-0 text-right">
          <p className="font-header text-xl/tight font-semibold whitespace-nowrap">{game.result}</p>
          {game.resultDetail ? (
            <p className="text-xs font-normal text-muted-foreground">{game.resultDetail}</p>
          ) : null}
        </div>
      </div>
      {game.note ? (
        <p className="mt-2 text-xs font-normal text-muted-foreground">{game.note}</p>
      ) : null}
    </li>
  )
}
