import { getRouteApi } from '@tanstack/react-router'
import Streaks from './CuriositiesSubComponents/Streaks'
import SeasonTotals from './CuriositiesSubComponents/SeasonTotals'
import GameRecords from './CuriositiesSubComponents/GameRecords'

const route = getRouteApi('/_layout/teams/$teamId/stats/')

const TeamCuriosities = () => {
  const data = route.useLoaderData()
  if (data.status === 404) return null
  const { stats } = data

  return (
    <div className="@container/records mt-2 sm:mt-4">
      <div className="flex max-w-7xl flex-col gap-10 pb-10">
        <SeasonTotals stats={stats} />
        <Streaks stats={stats} />
        <GameRecords title="Matchrekord hemma" records={stats.homeRecords} />
        <GameRecords title="Matchrekord borta" records={stats.awayRecords} />
      </div>
    </div>
  )
}

export default TeamCuriosities
