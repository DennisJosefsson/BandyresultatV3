import { Await, getRouteApi } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import SeasonListSkeleton from '@/components/Loading/Skeletons/SeasonListSkeleton'
import { PageMessage } from '@/components/Common/PageMessage'

const route = getRouteApi('/_layout/seasons/')

const link =
  'flex items-center justify-center px-2 py-2.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring @sm/records:px-3'
const pageLink = cn(link, 'font-medium text-muted-foreground hover:text-foreground')

const SeasonsList = () => {
  const women = route.useSearch({ select: (search) => search.women })
  const promiseData = route.useLoaderData({ select: (s) => s.data })

  return (
    <Await promise={promiseData} fallback={<SeasonListSkeleton />}>
      {(data) => {
        if (!data) return null
        if (data.status === 404) return <PageMessage>{data.message}</PageMessage>

        return (
          <ul className="grid grid-cols-1 gap-2 @2xl/records:grid-cols-2 @5xl/records:grid-cols-3">
            {data.seasons.map(({ seasonId, intYear: year, year: name, group }) => (
              // On the narrowest screens, the season gets a row of its own.
              <li
                key={seasonId}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] divide-x border bg-card @max-[19rem]/records:grid-cols-3"
              >
                <route.Link
                  to="/seasons/$year"
                  params={{ year }}
                  search={{ women }}
                  className={cn(
                    link,
                    'justify-start font-semibold tabular-nums @max-[19rem]/records:col-span-3 @max-[19rem]/records:border-r-0 @max-[19rem]/records:border-b',
                  )}
                >
                  {name}
                </route.Link>
                {group === null ? (
                  // The earliest seasons only had playoffs.
                  <route.Link
                    to="/seasons/$year/playoff/games"
                    params={{ year }}
                    search={{ women }}
                    className={cn(
                      pageLink,
                      'col-start-3 @max-[19rem]/records:col-span-2 @max-[19rem]/records:col-start-1',
                    )}
                  >
                    Matcher
                  </route.Link>
                ) : (
                  <>
                    <route.Link
                      to="/seasons/$year/$group/tables/$table"
                      params={{ year, group, table: 'all' }}
                      search={{ women }}
                      className={pageLink}
                    >
                      Tabell
                    </route.Link>
                    <route.Link
                      to="/seasons/$year/$group/games"
                      params={{ year, group }}
                      search={{ women }}
                      className={pageLink}
                    >
                      Matcher
                    </route.Link>
                  </>
                )}
                <route.Link
                  to="/seasons/$year/playoff/table"
                  params={{ year }}
                  search={{ women }}
                  className={pageLink}
                >
                  Slutspel
                </route.Link>
              </li>
            ))}
          </ul>
        )
      }}
    </Await>
  )
}

export default SeasonsList
