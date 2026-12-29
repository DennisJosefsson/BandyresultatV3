import type { CompareTeam } from '@/lib/types/team'
import type { CompareGamesBase, CompareGamesWithAge } from '@/lib/types/game'
import type { CompareBaseTable, CompareCategoryData, CompareStatsV2 } from '@/lib/types/compare'
import { useCookies } from '@/lib/contexts/cookieContext'
import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'
import { GameList } from '@/components/Common/Records/GameList'
import TeamTotals from './TeamTotals'
import HeadToHead from './HeadToHead'
import CompareTable from './CompareTable'
import { toCompareGameItem } from './compareGames'
import CompareActions from './CompareActions'

type CompareProps = {
  homeTeam: CompareTeam
  awayTeam: CompareTeam
  categoryData: CompareCategoryData
  allData: Array<CompareBaseTable>
  stats: Array<CompareStatsV2>
  firstGames: Array<CompareGamesBase>
  latestGames: Array<CompareGamesBase>
  latestHomeWin: Array<CompareGamesWithAge>
  latestAwayWin: Array<CompareGamesWithAge>
}

const Compare = ({
  homeTeam,
  awayTeam,
  categoryData,
  allData,
  stats,
  firstGames,
  latestGames,
  latestHomeWin,
  latestAwayWin,
}: CompareProps) => {
  const { favTeams } = useCookies()
  const gameLists = [
    { title: 'Senaste hemmavinsten', games: latestHomeWin },
    { title: 'Senaste bortavinsten', games: latestAwayWin },
    { title: 'Första matcherna', games: firstGames },
    { title: 'Senaste matcherna', games: latestGames },
  ].filter((list) => list.games.length > 0)

  return (
    <div className="@container/records">
      <RecordPage title="Inbördes möten" actions={<CompareActions />}>
        {allData.length > 0 ? (
          <HeadToHead homeTeam={homeTeam} awayTeam={awayTeam} table={allData[0]} />
        ) : null}
        <CompareTable
          homeTeamName={homeTeam.team.casualName}
          awayTeamName={awayTeam.team.casualName}
          allData={allData}
          categoryData={categoryData}
        />
        <TeamTotals stats={stats} />
        <RecordSection title="Matcher" columns={2}>
          {gameLists.map((list) => (
            <GameList
              key={list.title}
              title={list.title}
              games={list.games.map(toCompareGameItem)}
              favTeams={favTeams}
            />
          ))}
        </RecordSection>
      </RecordPage>
    </div>
  )
}

export default Compare
