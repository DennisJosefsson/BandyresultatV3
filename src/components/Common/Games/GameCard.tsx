import type { ReactNode } from 'react'
import { StarIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import { getSerieLabel } from '@/lib/utils/getSerieLabel'
import TeamLogo from '@/components/Common/TeamLogo'
import { Datum } from '@/components/Common/Date'

type GameTeam = Pick<TeamBaseWithLogo, 'teamId' | 'name' | 'logo'>

export type GameItem = {
  gameId: number
  date: string
  serieName: string
  home: GameTeam
  away: GameTeam
  /** Null for a game that has not been played. */
  result: string | null
  /** Shown below the result. */
  resultDetail?: ReactNode
  /** Shown below the game. */
  note?: ReactNode
  /** Only needed on pages that show games for both men and women. */
  women?: boolean
}

type GameCardProps = {
  game: GameItem
  /** These teams get a star. */
  favTeams?: Array<number>
  /** Turn off when a heading above the game already says it. */
  showSerie?: boolean
  showDate?: boolean
}

export function GameCard({
  game,
  favTeams = [],
  showSerie = true,
  showDate = true,
}: GameCardProps) {
  return (
    <div className="p-3 @sm/records:px-4">
      {showSerie || showDate ? (
        <div className="mb-2 flex justify-between gap-3 text-xs font-normal text-muted-foreground">
          {showSerie ? <span>{getSerieLabel(game.serieName)}</span> : null}
          {showDate ? <Datum className="shrink-0">{game.date}</Datum> : null}
        </div>
      ) : null}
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
              <span className="min-w-0 text-sm font-semibold wrap-break-word">
                {breakAfterSlash(team.name)}
              </span>
              {favTeams.includes(team.teamId) ? (
                <StarIcon aria-label="Favoritlag" className="-ml-1 size-3 shrink-0" />
              ) : null}
            </div>
          ))}
        </div>
        {game.result === null ? (
          <CompareLink game={game} />
        ) : (
          <div className="shrink-0 text-right">
            <p className="font-header text-xl/tight font-semibold whitespace-nowrap">
              {game.result}
            </p>
            {game.resultDetail ? (
              <p className="text-xs font-normal text-muted-foreground">{game.resultDetail}</p>
            ) : null}
          </div>
        )}
      </div>
      {game.note ? (
        <p className="mt-2 text-xs font-normal text-muted-foreground">{game.note}</p>
      ) : null}
    </div>
  )
}

/** Lets a name such as Broberg/Söderhamn break there, and not in the middle of a word. */
const breakAfterSlash = (name: string) => name.replace('/', '/\u200b')

/** Earlier games between the teams, in place of a result. */
function CompareLink({ game }: { game: GameItem }) {
  return (
    <Link
      to="/teams/compare"
      search={(prev) => ({
        women: game.women ?? prev.women ?? false,
        teamArray: [game.home.teamId, game.away.teamId],
      })}
      aria-label={`Inbördes möten, ${game.home.name} och ${game.away.name}`}
      title="Inbördes möten"
      className="shrink-0 border px-2.5 py-1.5 text-xs font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
    >
      H2H
    </Link>
  )
}
