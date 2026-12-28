import { useRef, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import RemoveTeamCard from '../../Team/RemoveTeamCard'
import AddTeamCard from '../../Team/AddTeamCard'
import { backLinkClass } from '../../Forms/FormPage'
import { useDeleteTeamseasonMutation } from '../../../-hooks/teamseason/useDeleteTeamseasonMutation'
import { useAddTeamSeasonMutation } from '../../../-hooks/teamseason/addTeamSeasonMutation'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/teamseason_/')

const TeamSeasonAddition = () => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<{ id: number; name: string } | null>(null)
  const { allTeams, teamSeasons } = route.useLoaderData()
  const { seasonId } = route.useParams()
  const women = route.useSearch({ select: (s) => s.women })
  const addMutation = useAddTeamSeasonMutation()
  const deleteMutation = useDeleteTeamseasonMutation(dialogRef)

  const teams = allTeams
    .filter((team) => team.women === women)
    .filter((team) => !teamSeasons.some((t) => t.teamId === team.teamId))
    .map((team) => ({ teamId: team.teamId, name: team.team.name }))

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <ConfirmDialog
        dialogRef={dialogRef}
        onClose={() => setSelected(null)}
        confirmFunction={() => {
          if (!selected) return
          deleteMutation.mutate({ data: { teamseasonId: selected.id } })
        }}
        confirmButtonText="Ja, ta bort"
        closeButtonText="Nej, stäng"
        confirmTitle={`Ta bort ${selected?.name ?? 'laget'} från säsongen?`}
      />
      <div>
        <route.Link
          to="/dashboard/season/$seasonId"
          params={{ seasonId }}
          search={{ women }}
          className={backLinkClass}
        >
          Säsongen
        </route.Link>
        <h1 className="text-lg font-semibold">Lag i säsongen</h1>
      </div>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <RemoveTeamCard
          title="Inlagda lag"
          teams={teamSeasons.map((team) => ({ id: team.teamseasonId, name: team.team.name }))}
          onRemove={(team) => {
            setSelected(team)
            dialogRef.current?.showModal()
          }}
        />
        <AddTeamCard
          teams={teams}
          onAdd={(teamId) => addMutation.mutate({ data: { seasonId, teamId } })}
        />
      </div>
    </div>
  )
}

export default TeamSeasonAddition
