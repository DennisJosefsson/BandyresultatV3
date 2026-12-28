import { createFileRoute } from '@tanstack/react-router'
import TeamNamesList from '../-components/Team/TeamNamesList'
import { getNewTeamLogoId } from '../-functions/TeamFunctions/getLastTeamLogoId'
import { getAllTeamNames } from '../-functions/TeamFunctions/getTeamNames'

export const Route = createFileRoute(
  '/_layout/dashboard/teamnames/',
)({
  loader: async () => {
    const [teamNames, logoId] = await Promise.all([
      getAllTeamNames(),
      getNewTeamLogoId(),
    ])
    if (!teamNames) {
      throw new Error('Missing teamNames data')
    }
    return { teamNames, logoId }
  },
  component: TeamNamesList,
})
