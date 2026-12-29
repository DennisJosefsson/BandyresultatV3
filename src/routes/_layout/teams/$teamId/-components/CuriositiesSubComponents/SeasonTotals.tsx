import type { TeamSeasonStats } from '@/lib/types/team'
import { getLatestDetail, getSeasonsDetail } from '@/components/Common/Records/seasonTotals'

const SeasonTotals = ({ stats }: { stats: TeamSeasonStats }) => {
  return (
    <dl className="grid grid-cols-2 gap-px border bg-border @5xl/records:grid-cols-4">
      <Total
        label="Säsonger i högsta serien"
        count={stats.firstDivisionSeasons}
        detail={getSeasonsDetail(stats)}
      />
      <Total
        label="Slutspel"
        count={stats.playoffCount.count}
        detail={getLatestDetail(stats.playoffCount)}
      />
      <Total
        label="Finaler"
        count={stats.finalCount.count}
        detail={getLatestDetail(stats.finalCount)}
      />
      <Total
        label="Finalvinster"
        count={stats.finalWinCount.count}
        detail={getLatestDetail(stats.finalWinCount)}
      />
    </dl>
  )
}

function Total({
  label,
  count,
  detail,
}: {
  label: string
  count: number | null
  detail: string | null
}) {
  return (
    // The subgrid keeps the figures in line when a label next to them wraps.
    <div className="row-span-3 grid grid-rows-subgrid bg-card p-3 @sm/records:p-4">
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className="pt-2 font-header text-3xl leading-none font-semibold">{count ?? 0}</dd>
      <dd className="pt-2 text-xs font-normal text-muted-foreground">{detail}</dd>
    </div>
  )
}

export default SeasonTotals
