import { useRef, useState } from 'react'
import { PlusIcon, Trash2Icon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import { useDeleteTeamseasonMutation } from '../../-hooks/teamseason/useDeleteTeamseasonMutation'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/')

const TeamSeason = () => {
  const { seasonId } = route.useParams()
  const teams = route.useLoaderData({ select: (s) => s.teams })
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<{ teamseasonId: number; name: string } | null>(null)
  const mutation = useDeleteTeamseasonMutation(dialogRef)

  return (
    <>
      <ConfirmDialog
        dialogRef={dialogRef}
        onClose={() => setSelected(null)}
        confirmFunction={() => {
          if (!selected) return
          mutation.mutate({ data: { teamseasonId: selected.teamseasonId } })
        }}
        confirmButtonText="Ja, ta bort"
        closeButtonText="Nej, stäng"
        confirmTitle={`Ta bort ${selected?.name ?? 'laget'} från säsongen?`}
      />
      <Card>
        <CardHeader className="items-center">
          <CardTitle className="text-base font-semibold">
            Lag{' '}
            <span className="text-sm font-normal text-muted-foreground tabular-nums">
              {teams.length}
            </span>
          </CardTitle>
          <CardAction>
            <Button
              variant="outline"
              render={
                <route.Link
                  to="/dashboard/season/$seasonId/teamseason"
                  params={{ seasonId }}
                  search={(prev) => ({ women: prev.women })}
                >
                  <PlusIcon /> Lägg till lag
                </route.Link>
              }
              nativeButton={false}
            />
          </CardAction>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <p className="text-sm text-muted-foreground">Inga lag i säsongen.</p>
          ) : (
            <ul className="columns-2 gap-x-8 text-sm">
              {teams.map((team) => (
                <li
                  key={team.teamseasonId}
                  className="flex break-inside-avoid flex-row items-center justify-between gap-2 border-t py-1"
                >
                  <span className="truncate" title={team.team.casualName}>
                    {team.team.casualName}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Ta bort ${team.team.casualName} från säsongen`}
                    title="Ta bort från säsongen"
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => {
                      setSelected({
                        teamseasonId: team.teamseasonId,
                        name: team.team.casualName,
                      })
                      dialogRef.current?.showModal()
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  )
}

export default TeamSeason
