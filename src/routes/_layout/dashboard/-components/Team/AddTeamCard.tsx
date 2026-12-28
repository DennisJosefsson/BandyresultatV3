import { useState } from 'react'
import { Input } from '@/components/base/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import { matchesSearch } from '../../-functions/matchesSearch'

type AddTeamCardProps = {
  /** The teams that can be added. */
  teams: Array<{ teamId: number; name: string }>
  onAdd: (teamId: number) => void
  emptyText?: string
}

const AddTeamCard = ({
  teams,
  onAdd,
  emptyText = 'Alla lag är redan tillagda.',
}: AddTeamCardProps) => {
  const [filter, setFilter] = useState('')
  const shownTeams = teams.filter((team) => matchesSearch(filter, [team.name]))

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="shrink-0 text-base font-semibold">Lägg till lag</CardTitle>
        <Input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Sök lag att lägga till"
          placeholder="Sök lag"
          className="max-w-48"
        />
      </CardHeader>
      <CardContent className="flex flex-row flex-wrap gap-2">
        {shownTeams.map((team) => (
          <Button
            key={team.teamId}
            size="sm"
            variant="outline"
            aria-label={`Lägg till ${team.name}`}
            onClick={() => onAdd(team.teamId)}
          >
            {team.name}
          </Button>
        ))}
        {shownTeams.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {teams.length === 0 ? emptyText : 'Inget lag matchar sökningen.'}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

export default AddTeamCard
