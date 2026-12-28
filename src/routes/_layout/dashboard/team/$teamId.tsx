import { Outlet, createFileRoute, useChildMatches } from '@tanstack/react-router'
import { zd } from '@/lib/utils/zod'
import { getEditTeam } from '../-functions/TeamFunctions/getEditTeam'
import { getCountiesForTeamForm } from '../-functions/TeamFunctions/getCountriesForTeamForm'
import EditTeam from '../-components/Forms/TeamForms/EditTeam'

export const Route = createFileRoute('/_layout/dashboard/team/$teamId')({
  params: {
    parse: (params) => ({
      teamId: zd.number().int().parse(Number(params.teamId)),
    }),
    stringify: ({ teamId }) => ({ teamId: `${teamId}` }),
  },
  loader: async ({ params: { teamId } }) => {
    const team = await getEditTeam({ data: { teamId } })
    const counties = await getCountiesForTeamForm()
    if (!team || !counties) throw new Error('Något gick fel')
    return { team, counties }
  },
  component: RouteComponent,
})

function RouteComponent() {
  // The pages for season names are shown instead of the form, not below it.
  const hasSubPage = useChildMatches({ select: (matches) => matches.length > 0 })

  return hasSubPage ? <Outlet /> : <EditTeam />
}
