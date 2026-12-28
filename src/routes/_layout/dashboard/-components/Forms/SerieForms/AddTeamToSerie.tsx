import { getRouteApi } from '@tanstack/react-router'
import { useAddTeamToSerieMutation } from '../../../-hooks/series/useAddTeamToSerieMutation'
import AddTeamCard from '../../Team/AddTeamCard'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit')

const AddTeamToSerie = () => {
  const { serieId } = route.useParams()
  const { teamsInCompetition, teamsInSerie } = route.useLoaderData()
  const mutation = useAddTeamToSerieMutation()

  const teams = teamsInCompetition
    .filter((team) => !teamsInSerie.some((t) => t.teamId === team.teamId))
    .map((team) => ({ teamId: team.teamId, name: team.team.casualName }))

  return (
    <AddTeamCard
      teams={teams}
      onAdd={(teamId) => mutation.mutate({ data: { serieId, teamId } })}
      emptyText={
        teamsInCompetition.length === 0
          ? 'Turneringen har inga lag. Lägg till dem där först.'
          : undefined
      }
    />
  )
}

export default AddTeamToSerie
