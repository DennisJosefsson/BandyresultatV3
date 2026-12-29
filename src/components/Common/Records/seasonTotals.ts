import type { TeamStatCount } from '@/lib/types/team'

type Seasons = {
  firstDivisionSeasons: number | null
  firstAndLatestSeason: Omit<TeamStatCount, 'count'>
}

export function getSeasonsDetail({ firstDivisionSeasons, firstAndLatestSeason }: Seasons) {
  if (!firstDivisionSeasons) return null
  if (firstDivisionSeasons === 1) return firstAndLatestSeason.first
  return `Första ${firstAndLatestSeason.first}, senaste ${firstAndLatestSeason.latest}`
}

export function getLatestDetail({ count, latest }: Omit<TeamStatCount, 'first'>) {
  return count ? `Senaste ${latest}` : null
}
