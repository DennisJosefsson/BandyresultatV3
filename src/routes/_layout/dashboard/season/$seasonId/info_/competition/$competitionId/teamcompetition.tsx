import { Button } from '@/components/base/ui/button'
import AddTeams from '@/routes/_layout/dashboard/-components/Forms/CompetitionForms/AddTeams'
import RemoveTeams from '@/routes/_layout/dashboard/-components/Forms/CompetitionForms/RemoveTeams'
import { backLinkClass } from '@/routes/_layout/dashboard/-components/Forms/FormPage'
import { getTeamsForCompetitions } from '@/routes/_layout/dashboard/-functions/CompetitionFunctions/getTeamsForCompetitions'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/competition/$competitionId/teamcompetition',
)({
  loader: async ({ params: { competitionId } }) => {
    const data = await getTeamsForCompetitions({
      data: { competitionId },
    })

    if (!data) throw new Error('Data missing from loader')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-end justify-between gap-2">
        <div>
          <Route.Link
          to="/dashboard/season/$seasonId"
          params={(prev) => ({ seasonId: prev.seasonId })}
          search={(prev) => ({ women: prev.women })}
          className={backLinkClass}
        >
          Säsongen
        </Route.Link>
          <h1 className="text-lg font-semibold">
            {data.status === 200 ? `Lag i ${data.competition.competitionName}` : 'Lag i turneringen'}
          </h1>
        </div>
        {data.status === 200 ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Route.Link
                to={
                  data.competition.isCup
                    ? '/dashboard/season/$seasonId/info/competition/$competitionId/generateCupSerie'
                    : '/dashboard/season/$seasonId/info/competition/$competitionId/generateSerie'
                }
                params={(prev) => ({
                  seasonId: prev.seasonId,
                  competitionId: prev.competitionId,
                })}
                search={(prev) => ({ women: prev.women })}
              >
                Generera serier
              </Route.Link>
            }
          />
        ) : null}
      </div>
      {data.status === 404 ? (
        <p className="text-sm">{data.message}</p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <RemoveTeams />
          <AddTeams />
        </div>
      )}
    </div>
  )
}
