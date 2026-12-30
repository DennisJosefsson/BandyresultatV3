import { getRouteApi } from '@tanstack/react-router'
import { PageMessage } from '@/components/Common/PageMessage'
import { groupByDecade } from '../-functions/groupByDecade'

const route = getRouteApi('/_layout/teams/$teamId/seasons/')

const TeamSeasons = () => {
  const data = route.useLoaderData()
  if (data.status === 404) return <PageMessage>{data.message}</PageMessage>

  return (
    <div className="flex max-w-7xl flex-col gap-8 pb-10">
      {groupByDecade(data.seasons).map(({ name, seasons }) => (
        <section key={name}>
          <h2 className="mb-3 font-header text-lg font-semibold">{name}</h2>
          <ul className="grid grid-cols-2 gap-2 @md/records:grid-cols-3 @2xl/records:grid-cols-5">
            {seasons.map(({ seasonId, year }) => (
              <li key={seasonId}>
                <route.Link
                  to="/teams/$teamId/seasons/$seasonId"
                  params={(prev) => ({ ...prev, seasonId })}
                  search={(prev) => ({ women: prev.women })}
                  className="block border bg-card px-3 py-2.5 text-center text-sm font-semibold tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {year}
                </route.Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default TeamSeasons
