import { getRouteApi } from '@tanstack/react-router'
import AddTeamCard from '../../Team/AddTeamCard'
import { useAddTeamToCompetitionMutation } from '../../../-hooks/competitions/useAddTeamToCompetitionMutation'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/competition/$competitionId/teamcompetition',
)

const AddTeams = () => {
  const { competitionId } = route.useParams()
  const data = route.useLoaderData()
  const mutation = useAddTeamToCompetitionMutation()

  if (data.status === 404) return null

  const teams = data.teamsInSeason
    .filter((team) => !data.teamsInCompetition.some((t) => t.teamId === team.teamId))
    .map((team) => ({ teamId: team.teamId, name: team.team.casualName }))

  return (
    <AddTeamCard
      teams={teams}
      onAdd={(teamId) => mutation.mutate({ data: { competitionId, teamId } })}
      emptyText={
        data.teamsInSeason.length === 0
          ? 'Säsongen har inga lag. Lägg till dem där först.'
          : undefined
      }
    />
  )
}

export default AddTeams
