import { ChevronDownIcon, ChevronLeftIcon } from 'lucide-react'
import { Outlet, getRouteApi, useLocation } from '@tanstack/react-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/base/ui/dropdown-menu'
import { Button } from '@/components/base/ui/button'
import { tabClass } from '../tabClass'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit')

const base = '/dashboard/season/$seasonId/info/serie/$serieId/edit'

const tabs = [
  { tab: 'details', label: 'Uppgifter', to: base },
  { tab: 'teams', label: 'Lag', to: `${base}/teamseries` },
  { tab: 'games', label: 'Matcher', to: `${base}/games` },
  { tab: 'table', label: 'Tabell', to: `${base}/editTable` },
  { tab: 'parents', label: 'Föräldraserier', to: `${base}/newParentId` },
] as const

const addLinks = [
  { label: 'En match', to: `${base}/singlegame` },
  { label: 'Flera matcher', to: `${base}/addGames` },
  { label: 'Resultat', to: `${base}/addResults` },
  { label: 'Resultat från CSV', to: `${base}/addCSVResults` },
  { label: 'Generera spelschema', to: `${base}/generateschedule` },
] as const

type Tab = (typeof tabs)[number]['tab']

const getTab = (pathname: string): Tab => {
  const page = pathname.split('/edit/')[1]?.split('/')[0]

  switch (page) {
    case undefined:
    case '':
      return 'details'
    case 'teamseries':
      return 'teams'
    case 'addTable':
    case 'editTable':
      return 'table'
    case 'newParentId':
    case 'editParentId':
      return 'parents'
    default:
      // The list, the pages for single games, and all ways to add games.
      return 'games'
  }
}

const SeriePage = () => {
  const { seasonId } = route.useParams()
  const { serie, competitionSeries, competitions } = route.useLoaderData()
  const currentTab = useLocation({ select: (location) => getTab(location.pathname) })
  const currentTo = tabs.find(({ tab }) => tab === currentTab)?.to ?? base
  const competition = competitions.find((c) => c.competitionId === serie.competitionId)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-end justify-between gap-2">
        <div>
          <route.Link
            to="/dashboard/season/$seasonId"
            params={{ seasonId }}
            search={(prev) => ({ women: prev.women })}
            className="flex w-fit flex-row items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeftIcon className="size-4" />
            {serie.season.year} {serie.season.women ? 'damer' : 'herrar'}
          </route.Link>
          <h1 className="text-lg font-semibold">{serie.serieName}</h1>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button>
                Lägg till <ChevronDownIcon />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-48">
            {addLinks.map(({ label, to }) => (
              <DropdownMenuItem
                key={to}
                render={
                  <route.Link to={to} search={(prev) => prev}>
                    {label}
                  </route.Link>
                }
              />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {competitionSeries.length > 1 ? (
        <nav
          aria-label={`Serier i ${competition?.competitionName ?? 'turneringen'}`}
          className="flex flex-row flex-wrap items-center gap-2"
        >
          <span className="mr-1 text-sm text-muted-foreground">{competition?.competitionName}</span>
          {competitionSeries.map((s) => (
            <Button
              key={s.serieId}
              size="sm"
              variant={s.serieId === serie.serieId ? 'default' : 'outline'}
              render={
                <route.Link
                  to={currentTo}
                  params={{ seasonId, serieId: s.serieId }}
                  search={(prev) => prev}
                >
                  {s.serieName}
                </route.Link>
              }
              nativeButton={false}
            />
          ))}
        </nav>
      ) : null}

      <nav aria-label="Serien" className="overflow-x-auto border-b">
        <ul className="flex flex-row gap-5">
          {tabs.map(({ tab, label, to }) => (
            <li key={tab}>
              <route.Link
                to={to}
                search={(prev) => prev}
                className={tabClass}
                data-current={tab === currentTab}
              >
                {label}
              </route.Link>
            </li>
          ))}
        </ul>
      </nav>

      <Outlet />
    </div>
  )
}

export default SeriePage
