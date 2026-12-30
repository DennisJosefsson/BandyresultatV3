import { Link } from '@tanstack/react-router'
import type { Team } from '@/lib/types/team'
import { Button } from '@/components/base/ui/button'
import { useSelectedTeams } from '../-hooks/useSelectedTeams'

/** The teams chosen for a comparison. Stays in view below a long list. */
const SelectedTeams = ({ teams }: { teams: Array<Team> }) => {
  const { selectedTeams, clearTeams } = useSelectedTeams()
  // An old link can hold teams that are not in the list.
  const chosen = selectedTeams.flatMap((id) => teams.find((team) => team.teamId === id) ?? [])
  if (chosen.length === 0) return null

  return (
    <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t bg-main-background py-3">
      <p aria-live="polite" className="text-sm font-normal">
        <span className="font-semibold">
          {chosen.map((team) => team.teamname.casualName).join(', ')}
        </span>
        {chosen.length === 1 ? '. Välj ett lag till för att jämföra.' : null}
        {chosen.length > 2 ? '. Det går bara att jämföra två lag.' : null}
      </p>
      <div className="flex gap-2">
        {chosen.length === 2 ? (
          <Button
            size="lg"
            nativeButton={false}
            render={
              <Link
                from="/teams"
                to="/teams/compare"
                search={(prev) => ({
                  women: prev.women,
                  teamArray: chosen.map((team) => team.teamId),
                })}
              />
            }
          >
            Jämför lagen
          </Button>
        ) : null}
        <Button size="lg" variant="outline" onClick={clearTeams}>
          Rensa
        </Button>
      </div>
    </div>
  )
}

export default SelectedTeams
