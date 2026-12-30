import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import Loading from '@/components/Loading/Loading'
import SeasonMapSkeleton from '@/components/Loading/Skeletons/SeasonMapSkeleton'
import {
  Await,
  createFileRoute,
} from '@tanstack/react-router'
import SeasonMap from '../-components/Maps/SeasonMap'
import { getTeamsForPlayoffMap } from '../-functions/playoff/getTeamForPlayoffMap'
import { getTeamsForPlayoffMapMeta } from '../-functions/playoff/getTeamForPlayoffMapMeta'
import SeasonMessage from '../-components/SeasonMessage'

export const Route = createFileRoute(
  '/_layout/seasons/$year/playoff/map',
)({
  loaderDeps: ({ search: { women } }) => ({ women }),
  loader: async ({ deps, params }) => {
    const mapMeta = await getTeamsForPlayoffMapMeta({
      data: { year: params.year, women: deps.women },
    })
    const data = getTeamsForPlayoffMap({
      data: { year: params.year, women: deps.women },
    })
    if (!data || !mapMeta) throw new Error('Missing data')

    return { data, mapMeta }
  },
  staticData: { breadcrumb: 'Karta' },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.mapMeta.meta.title ??
          'Bandyresultat - Karta',
      },
      {
        name: 'description',
        content:
          loaderData?.mapMeta.meta.description ??
          'Bandyresultat - Karta',
      },
      {
        property: 'og:description',
        content:
          loaderData?.mapMeta.meta.description ??
          'Bandyresultat - Karta',
      },
      {
        property: 'og:title',
        content:
          loaderData?.mapMeta.meta.title ??
          'Bandyresultat - Karta',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content:
          loaderData?.mapMeta.meta.url ??
          'https://www.bandyresultat.se',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),
  component: RouteComponent,
  pendingComponent: () => <Loading page="seasonStats" />,
})

function RouteComponent() {
  const promiseData = Route.useLoaderData({
    select: (s) => s.data,
  })
  return (
    <Await
      promise={promiseData}
      fallback={<SeasonMapSkeleton />}
    >
      {(data) => {
        if (!data) return null

        if (data.status === 404) {
          return <SeasonMessage message={data.message} />
        }
        return (
          <CustomCatchBoundary id="playoffmap">
            <SeasonMap
              title="Karta slutspel"
              teams={data.teams}
            />
          </CustomCatchBoundary>
        )
      }}
    </Await>
  )
}
