import type { ReactElement, ReactNode } from 'react'
import {
  Link,
  useLoaderData,
  useMatch,
  useMatches,
  useParams,
  useSearch,
} from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentActive } from '@/components/Common/Tables/segmentStyles'
import { useSidebar } from '@/components/base/ui/sidebar'
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from '@/components/base/ui/menubar'

/** The pages of a season, for when the sidebar is closed. */
const SeasonMenu = () => {
  const { open } = useSidebar()
  const data = useLoaderData({ from: '/_layout/seasons/$year' })
  const { year } = useParams({ from: '/_layout/seasons/$year' })
  const search = useSearch({ from: '__root__', select: ({ women }) => ({ women }) })
  const currentGroup = useParams({ strict: false, select: (params) => params.group })
  const matches = useMatches()
  // Only the final table is known, so there is nothing to show day by day.
  const hasStatic = useMatch({
    from: '/_layout/seasons/$year/$group',
    shouldThrow: false,
    select: ({ loaderData }) => loaderData?.status === 200 && loaderData.hasStatic,
  })

  const isWithin = (routeId: string) => matches.some((match) => match.routeId === routeId)
  // The earliest seasons only had playoffs.
  const groups = data.status === 200 ? data.groups : []
  const cups = data.status === 200 ? data.cups : []
  // Outside the series, the first menu is for the highest one.
  const serie = groups.find(({ group }) => group === currentGroup) ?? groups.at(0)
  const params = { year }
  const isTable = matches.some(({ routeId }) =>
    routeId.startsWith('/_layout/seasons/$year/$group/tables'),
  )

  return (
    <Menubar
      aria-label="Säsongens sidor"
      className={cn(
        'flex h-auto w-full gap-0 divide-x bg-card p-0 md:w-fit',
        // On phones the sidebar is always closed. Hidden here rather than left
        // out, so that the menu is there from the start.
        open && 'md:hidden',
      )}
    >
      {serie ? (
        <Menu
          label="Seriespel"
          isCurrent={currentGroup !== undefined || isWithin('/_layout/seasons/$year/stats/')}
        >
          <MenubarGroup>
            <Heading>{serie.name}</Heading>
            <Item>
              <Link
                to="/seasons/$year/$group/tables/$table"
                params={{ year, group: serie.group, table: 'all' }}
                search={search}
                // Also for the home and away tables.
                aria-current={isTable ? 'page' : undefined}
              >
                Tabell
              </Link>
            </Item>
            <Item>
              <Link
                to="/seasons/$year/$group/games"
                params={{ year, group: serie.group }}
                search={search}
              >
                Matcher
              </Link>
            </Item>
            {hasStatic ? null : (
              <>
                <Item>
                  <Link
                    to="/seasons/$year/$group/development"
                    params={{ year, group: serie.group }}
                    search={{ ...search, index: 0 }}
                    activeOptions={{ includeSearch: false }}
                  >
                    Utveckling
                  </Link>
                </Item>
                <Item>
                  <Link
                    to="/seasons/$year/$group/interval"
                    params={{ year, group: serie.group }}
                    search={{ ...search, start: 0 }}
                    activeOptions={{ includeSearch: false }}
                  >
                    Intervall
                  </Link>
                </Item>
                <Item>
                  <Link
                    to="/seasons/$year/$group/stats"
                    params={{ year, group: serie.group }}
                    search={search}
                  >
                    Statistik
                  </Link>
                </Item>
              </>
            )}
            <Item>
              <Link
                to="/seasons/$year/$group/map"
                params={{ year, group: serie.group }}
                search={search}
              >
                Karta
              </Link>
            </Item>
          </MenubarGroup>
          <MenubarSeparator className="mx-0 my-0" />
          <Item>
            <Link to="/seasons/$year/stats" params={params} search={search}>
              Säsongsstatistik
            </Link>
          </Item>
        </Menu>
      ) : null}

      <Menu label="Slutspel" isCurrent={isWithin('/_layout/seasons/$year/playoff')}>
        <Item>
          <Link to="/seasons/$year/playoff/table" params={params} search={search}>
            Slutspelsträd
          </Link>
        </Item>
        <Item>
          <Link to="/seasons/$year/playoff/games" params={params} search={search}>
            Matcher
          </Link>
        </Item>
        <Item>
          <Link to="/seasons/$year/playoff/stats" params={params} search={search}>
            Statistik
          </Link>
        </Item>
        <Item>
          <Link to="/seasons/$year/playoff/map" params={params} search={search}>
            Karta
          </Link>
        </Item>
      </Menu>

      {groups.length > 1 ? (
        <Menu label="Serier">
          {groups.map(({ serieId, group, name }) => (
            <Item key={serieId}>
              {currentGroup === undefined ? (
                <Link
                  to="/seasons/$year/$group/tables/$table"
                  params={{ year, group, table: 'all' }}
                  search={search}
                >
                  {name}
                </Link>
              ) : (
                // The same page, for the other serie.
                <Link
                  to="."
                  params={(prev) => ({ ...prev, group })}
                  search={search}
                  activeOptions={{ includeSearch: false }}
                >
                  {name}
                </Link>
              )}
            </Item>
          ))}
        </Menu>
      ) : null}

      {cups.length > 0 ? (
        <Menu label="Cuper" isCurrent={isWithin('/_layout/seasons/$year/cup')}>
          {cups.map(({ competitionId, competitionName }) => (
            <MenubarGroup key={competitionId} className="not-first:border-t">
              <Heading>{competitionName}</Heading>
              <Item>
                <Link
                  to="/seasons/$year/cup/$competitionName/tables"
                  params={{ year, competitionName }}
                  search={search}
                >
                  Tabeller
                </Link>
              </Item>
              <Item>
                <Link
                  to="/seasons/$year/cup/$competitionName/games"
                  params={{ year, competitionName }}
                  search={search}
                >
                  Matcher
                </Link>
              </Item>
              <Item>
                <Link
                  to="/seasons/$year/cup/$competitionName/playoff"
                  params={{ year, competitionName }}
                  search={search}
                >
                  Slutspel
                </Link>
              </Item>
            </MenubarGroup>
          ))}
        </Menu>
      ) : null}
    </Menubar>
  )
}

type MenuProps = {
  label: string
  /** The page that is open belongs to this menu. */
  isCurrent?: boolean
  children: ReactNode
}

function Menu({ label, isCurrent = false, children }: MenuProps) {
  return (
    <MenubarMenu>
      <MenubarTrigger
        className={cn(
          'flex-auto justify-center px-1 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring aria-expanded:text-foreground md:px-4',
          isCurrent &&
            cn(
              segmentActive,
              'hover:bg-primary aria-expanded:bg-primary aria-expanded:text-primary-foreground',
            ),
        )}
      >
        {label}
      </MenubarTrigger>
      <MenubarContent alignOffset={0} sideOffset={4} className="w-auto max-w-60 min-w-44 font-sans">
        {children}
      </MenubarContent>
    </MenubarMenu>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <MenubarLabel className="px-3 pt-3 pb-1 font-header font-semibold">{children}</MenubarLabel>
  )
}

/** The whole row is the link. */
function Item({ children }: { children: ReactElement }) {
  return (
    <MenubarItem
      render={children}
      nativeButton={false}
      className="cursor-pointer border-l-2 border-transparent px-3 py-2.5 text-sm font-medium aria-[current=page]:border-primary aria-[current=page]:font-semibold"
    />
  )
}

export default SeasonMenu
