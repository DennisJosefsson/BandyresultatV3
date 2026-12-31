import { StarIcon, TrophyIcon } from 'lucide-react'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import { cn } from '@/lib/utils/utils'
import { breakAfterSlash } from '@/lib/utils/breakAfterSlash'
import { useCookies } from '@/lib/contexts/cookieContext'
import TeamLogo from '@/components/Common/TeamLogo'

type TeamRowProps = {
  team: Pick<TeamBaseWithLogo, 'teamId' | 'name' | 'casualName' | 'logo'>
  score: number | null
  /** Left out when the winner is not known. */
  outcome?: 'won' | 'lost'
  /** Highlights the winner of the final. */
  isFinal?: boolean
}

const TeamRow = ({ team, score, outcome, isFinal = false }: TeamRowProps) => {
  const { favTeams } = useCookies()
  const isChampion = isFinal && outcome === 'won'

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 px-3 py-1.5 text-sm font-semibold',
        isFinal && 'gap-3 py-2.5 text-base @xl/records:px-4 @xl/records:text-lg',
        outcome === 'lost' && 'font-normal text-muted-foreground',
        isChampion && 'bg-record text-record-foreground',
      )}
    >
      <TeamLogo
        logoId={team.logo.logoId}
        hasDark={team.logo.hasDark}
        size={64}
        className={cn('size-5 shrink-0 object-scale-down', isFinal && 'size-7')}
      />
      <span className="min-w-0 wrap-break-word">
        {breakAfterSlash(isFinal ? team.name : team.casualName)}
      </span>
      {favTeams.includes(team.teamId) ? (
        <StarIcon aria-label="Favoritlag" className="-ml-1 size-3 shrink-0" />
      ) : null}
      {isChampion ? (
        <TrophyIcon aria-label="Vinnare" className="size-4 shrink-0" />
      ) : outcome === 'won' ? (
        <span className="sr-only">Vidare</span>
      ) : null}
      {score === null ? null : (
        <span className="ml-auto pl-2 font-header text-base/none tabular-nums">{score}</span>
      )}
    </div>
  )
}

export default TeamRow
