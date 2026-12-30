import { useNavigate, useSearch } from '@tanstack/react-router'

/** The teams chosen for a comparison. They are kept in the address. */
export const useSelectedTeams = () => {
  const selectedTeams = useSearch({ from: '/_layout/teams', select: (s) => s.teamArray }) ?? []
  const navigate = useNavigate()

  const setSelectedTeams = (update: (teams: Array<number>) => Array<number>) =>
    navigate({
      to: '.',
      resetScroll: false,
      replace: true,
      search: (prev) => {
        const teams = update(prev.teamArray ?? [])
        return { ...prev, teamArray: teams.length > 0 ? teams : undefined }
      },
    })

  return {
    selectedTeams,
    toggleTeam: (teamId: number) =>
      setSelectedTeams((teams) =>
        teams.includes(teamId) ? teams.filter((id) => id !== teamId) : [...teams, teamId],
      ),
    clearTeams: () => setSelectedTeams(() => []),
  }
}
