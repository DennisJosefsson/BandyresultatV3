import type { CompareStatsV2 } from '@/lib/types/compare'
import TeamLogo from '@/components/Common/TeamLogo'
import { getLatestDetail, getSeasonsDetail } from '@/components/Common/Records/seasonTotals'

const totals: Array<{
  title: string
  getCount: (stats: CompareStatsV2) => number | null
  getDetail: (stats: CompareStatsV2) => string | null
}> = [
  {
    title: 'Säsonger i högsta serien',
    getCount: (stats) => stats.firstDivisionSeasons,
    getDetail: getSeasonsDetail,
  },
  {
    title: 'Slutspel',
    getCount: (stats) => stats.playoffCount.count,
    getDetail: (stats) => getLatestDetail(stats.playoffCount),
  },
  {
    title: 'Finaler',
    getCount: (stats) => stats.finalCount.count,
    getDetail: (stats) => getLatestDetail(stats.finalCount),
  },
  {
    title: 'Finalvinster',
    getCount: (stats) => stats.finalWinCount.count,
    getDetail: (stats) => getLatestDetail(stats.finalWinCount),
  },
]

/** What each team has achieved, not only against the other. */
const TeamTotals = ({ stats }: { stats: Array<CompareStatsV2> }) => {
  if (stats.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-header text-lg font-semibold @3xl/records:text-xl">Lagens meriter</h2>
      <div className="grid grid-cols-1 gap-x-6 gap-y-8 @2xl/records:grid-cols-2">
        {totals.map(({ title, getCount, getDetail }) => (
          <div key={title} className="min-w-0">
            <h3 className="mb-2 font-header text-sm font-semibold">{title}</h3>
            <ul className="divide-y border bg-card">
              {stats.map((team) => (
                <li
                  key={team.teamId}
                  className="flex min-h-14 items-center gap-3 px-3 py-2 @sm/records:px-4"
                >
                  <TeamLogo
                    logoId={team.team.logo.logoId}
                    hasDark={team.team.logo.hasDark}
                    size={64}
                    className="size-7 shrink-0 object-scale-down"
                  />
                  <div className="min-w-0 grow">
                    <p className="text-sm font-semibold wrap-break-word">{team.team.name}</p>
                    <p className="text-xs font-normal text-muted-foreground">{getDetail(team)}</p>
                  </div>
                  <p className="shrink-0 font-header text-xl font-semibold">
                    {getCount(team) ?? 0}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default TeamTotals
