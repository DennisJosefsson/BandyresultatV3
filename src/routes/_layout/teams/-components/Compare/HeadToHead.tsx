import { StarIcon } from 'lucide-react'
import type { CompareTeam } from '@/lib/types/team'
import type { CompareBaseTable } from '@/lib/types/compare'
import { cn } from '@/lib/utils/utils'
import { useCookies } from '@/lib/contexts/cookieContext'
import TeamLogo from '@/components/Common/TeamLogo'
import { OutcomeSwatch, ShareBar } from '@/components/Common/Records/ShareBar'

type HeadToHeadProps = {
  homeTeam: CompareTeam
  awayTeam: CompareTeam
  /** All games, from the home team's perspective. */
  table: CompareBaseTable
}

const HeadToHead = ({ homeTeam, awayTeam, table }: HeadToHeadProps) => {
  return (
    <section className="border bg-card p-3 @sm/records:p-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-3 @sm/records:gap-x-6">
        <Team team={homeTeam} />
        <p className="self-center text-center text-sm font-semibold">
          {table.totalGames} {table.totalGames === 1 ? 'match' : 'matcher'}
        </p>
        <Team team={awayTeam} isRight />

        <Wins outcome="home" label="Vinster" value={table.totalWins} />
        <Wins outcome="draw" label="Oavgjorda" value={table.totalDraws} />
        <Wins outcome="away" label="Vinster" value={table.totalLost} />
      </div>
      <ShareBar
        className="mt-4 h-3"
        parts={[
          { outcome: 'home', value: table.totalWins },
          { outcome: 'draw', value: table.totalDraws },
          { outcome: 'away', value: table.totalLost },
        ]}
      />
    </section>
  )
}

function Team({ team: { teamId, team }, isRight }: { team: CompareTeam; isRight?: boolean }) {
  const { favTeams } = useCookies()
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-2 self-start @2xl/records:items-center @2xl/records:gap-4',
        isRight
          ? 'items-end text-right @2xl/records:flex-row-reverse'
          : 'items-start @2xl/records:flex-row',
      )}
    >
      <TeamLogo
        logoId={team.logo.logoId}
        hasDark={team.logo.hasDark}
        size={128}
        className="size-12 shrink-0 object-scale-down @2xl/records:size-16"
      />
      <h2 className="max-w-full min-w-0 font-header text-base/tight font-semibold wrap-break-word @2xl/records:text-xl/tight">
        {team.name}
        {favTeams.includes(teamId) ? (
          <StarIcon aria-label="Favoritlag" className="ml-1.5 inline size-3" />
        ) : null}
      </h2>
    </div>
  )
}

function Wins({
  outcome,
  label,
  value,
}: {
  outcome: 'home' | 'draw' | 'away'
  label: string
  value: number
}) {
  return (
    <div
      className={cn(
        'mt-5',
        outcome === 'draw' && 'text-center',
        outcome === 'away' && 'text-right',
      )}
    >
      <p
        className={cn(
          'font-header text-3xl leading-none font-semibold',
          outcome !== 'draw' && '@sm/records:text-5xl',
        )}
      >
        {value}
      </p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
        <OutcomeSwatch outcome={outcome} />
        {label}
      </p>
    </div>
  )
}

export default HeadToHead
