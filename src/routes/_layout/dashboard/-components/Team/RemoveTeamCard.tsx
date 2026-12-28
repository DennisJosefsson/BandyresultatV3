import { Trash2Icon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'

type RemoveTeamCardProps<T> = {
  title: string
  teams: Array<T>
  onRemove: (team: T) => void
}

const RemoveTeamCard = <T extends { id: number; name: string }>({
  title,
  teams,
  onRemove,
}: RemoveTeamCardProps<T>) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          {title}{' '}
          <span className="text-sm font-normal text-muted-foreground tabular-nums">
            {teams.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {teams.length === 0 ? (
          <p className="text-sm text-muted-foreground">Inga lag än.</p>
        ) : (
          <ul className="columns-1 gap-x-8 text-sm sm:columns-2">
            {teams.map((team) => (
              <li
                key={team.id}
                className="flex break-inside-avoid flex-row items-center justify-between gap-2 border-t py-1"
              >
                <span>{team.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Ta bort ${team.name}`}
                  title="Ta bort"
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onRemove(team)}
                >
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default RemoveTeamCard
