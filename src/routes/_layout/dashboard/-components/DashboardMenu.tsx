import type { ReactNode } from 'react'
import { Link, useLocation } from '@tanstack/react-router'

type Section = 'start' | 'seasons' | 'games' | 'teams' | 'teamnames'

const getSection = (pathname: string): Section => {
  const [, , page] = pathname.split('/')

  switch (page) {
    case 'season':
    case 'seasons':
    case 'newseason':
      return 'seasons'
    case 'team':
    case 'teams':
      return 'teams'
    case 'games':
    case 'teamnames':
      return page
    default:
      // The start page, and the pages for single errors.
      return 'start'
  }
}

const itemClass =
  'flex items-center gap-1.5 border-b-2 border-transparent px-1 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[current=true]:border-foreground data-[current=true]:font-semibold data-[current=true]:text-foreground'

const DashboardMenu = ({ unplayedGames }: { unplayedGames: number }) => {
  const section = useLocation({ select: (location) => getSection(location.pathname) })

  const items: Array<{ section: Section; link: ReactNode }> = [
    {
      section: 'start',
      link: (
        <Link
          from="/dashboard"
          to="/dashboard"
          activeOptions={{ exact: true, includeSearch: false }}
          search={(prev) => ({ women: prev.women })}
          className={itemClass}
          data-current={section === 'start'}
        >
          Översikt
        </Link>
      ),
    },
    {
      section: 'seasons',
      link: (
        <Link
          from="/dashboard"
          to="/dashboard/seasons"
          search={(prev) => ({ women: prev.women })}
          className={itemClass}
          data-current={section === 'seasons'}
        >
          Säsonger
        </Link>
      ),
    },
    {
      section: 'games',
      link: (
        <Link
          from="/dashboard"
          to="/dashboard/games/$today"
          params={{ today: 'false' }}
          search={(prev) => ({ women: prev.women })}
          className={itemClass}
          data-current={section === 'games'}
        >
          Matcher
          {unplayedGames > 0 ? (
            <span
              className="bg-muted px-1.5 text-xs text-foreground tabular-nums"
              title="Matcher utan resultat"
            >
              {unplayedGames}
            </span>
          ) : null}
        </Link>
      ),
    },
    {
      section: 'teams',
      link: (
        <Link
          from="/dashboard"
          to="/dashboard/teams"
          search={(prev) => ({ women: prev.women })}
          className={itemClass}
          data-current={section === 'teams'}
        >
          Lag
        </Link>
      ),
    },
    {
      section: 'teamnames',
      link: (
        <Link
          from="/dashboard"
          to="/dashboard/teamnames"
          search={(prev) => ({ women: prev.women })}
          className={itemClass}
          data-current={section === 'teamnames'}
        >
          Lagnamn
        </Link>
      ),
    },
  ]

  return (
    <nav aria-label="Dashboard" className="overflow-x-auto border-b px-2">
      <ul className="flex flex-row gap-3 sm:gap-6">
        {items.map((item) => (
          <li key={item.section}>{item.link}</li>
        ))}
      </ul>
    </nav>
  )
}

export default DashboardMenu
