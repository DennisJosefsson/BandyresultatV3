import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Input } from '@/components/base/ui/input'
import TeamsListItem from './TeamsListItem'
import SelectedTeams from '../SelectedTeams'
import { useSelectedTeams } from '../../-hooks/useSelectedTeams'
import { filterTeams } from '../../-functions/utils/filterTeams'

const route = getRouteApi('/_layout/teams/list')

const TeamsList = () => {
  const [filter, setFilter] = useState('')
  const { selectedTeams, toggleTeam } = useSelectedTeams()
  const data = route.useLoaderData()
  const teams = filterTeams(data, filter)

  return (
    <div className="@container/records mt-2">
      <RecordPage title="Laglista">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="team-filter" className="text-sm font-semibold">
              Sök lag
            </label>
            <Input
              id="team-filter"
              type="search"
              autoComplete="off"
              placeholder="Skriv en del av namnet"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="h-10 max-w-md bg-card text-base md:text-sm"
            />
            <p className="text-sm font-normal text-muted-foreground">
              Kryssa för två lag för att jämföra dem.
            </p>
          </div>
          {teams.length === 0 ? (
            <p className="text-sm font-normal">Inget lag matchar ”{filter.trim()}”.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2 @xl/records:grid-cols-2 @4xl/records:grid-cols-3">
              {teams.map((team) => (
                <TeamsListItem
                  key={team.teamId}
                  team={team}
                  isSelected={selectedTeams.includes(team.teamId)}
                  onToggle={() => toggleTeam(team.teamId)}
                />
              ))}
            </ul>
          )}
          <SelectedTeams teams={data} />
        </div>
      </RecordPage>
    </div>
  )
}

export default TeamsList
