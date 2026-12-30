import { Link } from '@tanstack/react-router'
import type { Team } from '@/lib/types/team'
import { cn } from '@/lib/utils/utils'
import { breakAfterSlash } from '@/lib/utils/breakAfterSlash'
import TeamLogo from '@/components/Common/TeamLogo'
import { Checkbox } from '@/components/base/ui/checkbox'

type TeamsListItemProps = {
  team: Team
  isSelected: boolean
  onToggle: () => void
}

const TeamsListItem = ({ team, isSelected, onToggle }: TeamsListItemProps) => {
  const { name, logo } = team.teamname

  return (
    <li
      className={cn(
        'flex items-stretch border bg-card',
        isSelected && 'bg-record text-record-foreground',
      )}
    >
      <Link
        from="/teams"
        to="/teams/$teamId/tables"
        params={{ teamId: team.teamId }}
        search={(prev) => ({ ...prev })}
        className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-sm font-semibold outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <TeamLogo
          className="size-5 shrink-0 object-scale-down"
          size={32}
          logoId={logo?.logoId}
          hasDark={logo?.hasDark}
        />
        <span className="min-w-0 wrap-break-word">{breakAfterSlash(name)}</span>
      </Link>
      <span className="flex w-11 shrink-0 items-center justify-center">
        <Checkbox
          aria-label={`Välj ${name} för jämförelse`}
          checked={isSelected}
          onCheckedChange={onToggle}
          className="size-5 border-muted-foreground"
        />
      </span>
    </li>
  )
}

export default TeamsListItem
