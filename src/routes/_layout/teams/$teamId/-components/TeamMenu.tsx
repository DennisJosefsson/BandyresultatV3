import { getRouteApi } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentActive } from '@/components/Common/Tables/segmentStyles'
import { useSidebar } from '@/components/base/ui/sidebar'

const route = getRouteApi('/_layout/teams/$teamId')

const pages = [
  { to: '/teams/$teamId/tables', label: 'Tabeller' },
  { to: '/teams/$teamId/latest', label: 'Senaste fem' },
  { to: '/teams/$teamId/seasons', label: 'Alla säsonger' },
  { to: '/teams/$teamId/stats', label: 'Statistik' },
] as const

/** The pages of a team, for when the sidebar is closed. */
const TeamMenu = () => {
  const { open } = useSidebar()
  const teamId = route.useParams({ select: (params) => params.teamId })

  return (
    <nav
      aria-label="Lagets sidor"
      className={cn(
        'grid grid-cols-2 gap-px border bg-border @md/records:grid-cols-4',
        // On phones the sidebar is always closed.
        open && 'md:hidden',
      )}
    >
      {pages.map(({ to, label }) => (
        <route.Link
          key={to}
          to={to}
          params={{ teamId }}
          search={(prev) => ({ women: prev.women })}
          activeOptions={{ includeSearch: false }}
          activeProps={{ className: segmentActive }}
          inactiveProps={{ className: 'bg-card text-muted-foreground hover:text-foreground' }}
          className="px-2 py-2 text-center text-sm font-medium outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {label}
        </route.Link>
      ))}
    </nav>
  )
}

export default TeamMenu
