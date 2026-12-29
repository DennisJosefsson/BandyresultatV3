import type { DivisionScoreStats, MaxMinGames, ScoreStats } from '@/lib/types/stats'
import { useCookies } from '@/lib/contexts/cookieContext'
import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'
import { GameList } from '@/components/Common/Records/GameList'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { StatPanel, formatCount } from './StatPanel'

type SeasonStatsProps = {
  title: string
  stats: ScoreStats
  divisionStats?: Array<DivisionScoreStats>
  games: MaxMinGames
}

/** Statistics for a whole season, a serie or the playoffs. */
const SeasonStats = ({ title, stats, divisionStats = [], games }: SeasonStatsProps) => {
  // With a single division, its numbers are the same as the totals.
  const divisions = divisionStats.length > 1 ? divisionStats : null

  return (
    <div className="@container/records">
      <RecordPage title={title}>
        <RecordSection columns={2}>
          <StatPanel
            title="Resultat"
            total={`${formatCount(stats.gameCount)} ${stats.gameCount === 1 ? 'match' : 'matcher'}`}
            parts={[
              {
                outcome: 'home',
                label: 'Hemmavinst',
                value: stats.homeWinCount,
                detail: `${formatShare(stats.homeWinAvg)} %`,
              },
              {
                outcome: 'draw',
                label: 'Oavgjort',
                value: stats.drawCount,
                detail: `${formatShare(stats.drawAvg)} %`,
              },
              {
                outcome: 'away',
                label: 'Bortavinst',
                value: stats.awayWinCount,
                detail: `${formatShare(stats.awayWinAvg)} %`,
              },
            ]}
            divisions={
              divisions && {
                caption: 'Procent per division',
                columns: ['Hemma', 'Oavgjort', 'Borta'],
                rows: divisions.map((division) => ({
                  name: division.divisionName,
                  parts: [
                    { outcome: 'home', value: division.homeWinAvg },
                    { outcome: 'draw', value: division.drawAvg },
                    { outcome: 'away', value: division.awayWinAvg },
                  ],
                })),
                max: 100,
                format: formatShare,
              }
            }
          />
          <StatPanel
            title="Mål"
            total={`${formatCount(stats.goalsScored)} mål`}
            totalDetail={`${formatAverage(stats.avgGoalsScored)} per match`}
            parts={[
              {
                outcome: 'home',
                label: 'Hemmalag',
                value: stats.homeGoalsScored,
                detail: `${formatAverage(stats.homeAvgGoalsScored)} per match`,
              },
              {
                outcome: 'away',
                label: 'Bortalag',
                value: stats.awayGoalsScored,
                detail: `${formatAverage(stats.awayAvgGoalsScored)} per match`,
              },
            ]}
            divisions={
              divisions && {
                caption: 'Mål per match och division',
                columns: ['Hemma', 'Borta', 'Totalt'],
                rows: divisions.map((division) => ({
                  name: division.divisionName,
                  parts: [
                    { outcome: 'home', value: division.homeAvgGoalsScored },
                    { outcome: 'away', value: division.awayAvgGoalsScored },
                  ],
                  total: division.avgGoalsScored,
                })),
                max: Math.max(
                  ...divisions.map(
                    (division) =>
                      (division.homeAvgGoalsScored ?? 0) + (division.awayAvgGoalsScored ?? 0),
                  ),
                ),
                format: formatAverage,
              }
            }
          />
        </RecordSection>
        <Games games={games} />
      </RecordPage>
    </div>
  )
}

function Games({ games }: { games: MaxMinGames }) {
  const { favTeams } = useCookies()
  // The view has null instead of an empty array when there are no games.
  const lists = [
    { title: 'Flest antal mål', games: games.maxGoalGames ?? [] },
    { title: 'Minst antal mål', games: games.minGoalGames ?? [] },
    { title: 'Störst målskillnad', games: games.maxGoalDifferenceGames ?? [] },
  ].filter((list) => list.games.length > 0)

  if (lists.length === 0) return <p className="text-sm font-semibold">Matchdata saknas.</p>

  return (
    <RecordSection title="Matcher">
      {lists.map((list) => (
        <GameList
          key={list.title}
          title={list.title}
          games={list.games.map(toGameListItem)}
          favTeams={favTeams}
        />
      ))}
    </RecordSection>
  )
}

const formatShare = (value: number | null) =>
  (value ?? 0).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const formatAverage = (value: number | null) =>
  (value ?? 0).toLocaleString('sv-SE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default SeasonStats
