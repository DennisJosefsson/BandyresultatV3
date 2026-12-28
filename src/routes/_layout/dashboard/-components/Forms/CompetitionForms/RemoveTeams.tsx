import { useRef, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import RemoveTeamCard from '../../Team/RemoveTeamCard'
import { useDeleteTeamcompetitionMutation } from '../../../-hooks/competitions/useDeleteTeamcompetitionMutation'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/competition/$competitionId/teamcompetition',
)

const RemoveTeams = () => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<{ id: number; name: string } | null>(null)
  const data = route.useLoaderData()
  const mutation = useDeleteTeamcompetitionMutation(dialogRef)

  if (data.status === 404) return null

  return (
    <>
      <ConfirmDialog
        dialogRef={dialogRef}
        onClose={() => setSelected(null)}
        confirmFunction={() => {
          if (!selected) return
          mutation.mutate({ data: { teamCompetitionId: selected.id } })
        }}
        confirmButtonText="Ja, ta bort"
        closeButtonText="Nej, stäng"
        confirmTitle={`Ta bort ${selected?.name ?? 'laget'} från turneringen?`}
      />
      <RemoveTeamCard
        title="Lag i turneringen"
        teams={data.teamsInCompetition.map((team) => ({
          id: team.teamCompetitionId,
          name: team.team.casualName,
        }))}
        onRemove={(team) => {
          setSelected(team)
          dialogRef.current?.showModal()
        }}
      />
    </>
  )
}

export default RemoveTeams
