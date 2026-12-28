import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import EditTeamSerie from '@/routes/_layout/dashboard/-components/Forms/SerieForms/EditTeamserie'
import AddTeamToSerie from '@/routes/_layout/dashboard/-components/Forms/SerieForms/AddTeamToSerie'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/teamseries',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const teamIds = useLoaderData({
    from: '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
    select: (s) => s.teamsInSerie.map((t) => t.teamseriesId).join(),
  })

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <AddTeamToSerie />
      {/* Built anew when teams are added or removed, see remountDeps in edit.tsx. */}
      <EditTeamSerie key={teamIds} />
    </div>
  )
}
