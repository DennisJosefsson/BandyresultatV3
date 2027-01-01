import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import SeasonMapSkeleton from '@/components/Loading/Skeletons/SeasonMapSkeleton'
import {
  Await,
  createFileRoute,
  getRouteApi,
} from '@tanstack/react-router'
import SeasonMessage from '../-components/SeasonMessage'
import SeasonMap from '../-components/Maps/SeasonMap'
import { getTeamsForGroupMap } from '../-functions/map/getTeamsForGroupMap'
import { getTeamsForGroupMapMeta } from '../-functions/map/getTeamsForGroupMapMeta'

const groupRoute = getRouteApi(
  '/_layout/seasons/$year/$group',
)

export const Route = createFileRoute(
  '/_layout/seasons/$year/$group/map',
)({
  loaderDeps: ({ search: { women } }) => ({ women }),
  loader: async ({ deps, params }) => {
    const mapMeta = getTeamsForGroupMapMeta({
      group: params.group,
      year: params.year,
      women: deps.women,
    })
    const data = getTeamsForGroupMap({
      data: {
        group: params.group,
        year: params.year,
        women: deps.women,
      },
    })

    return { data, mapMeta }
  },
  component: RouteComponent,

  staticData: {
    breadcrumb: (match) =>
      match.loaderData?.mapMeta.breadCrumb ?? 'Karta',
  },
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
})

function RouteComponent() {
  const serie = groupRoute.useLoaderData()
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
          <CustomCatchBoundary id="groupmap">
            <SeasonMap
              title={
                serie?.status === 200
                  ? `Karta ${serie.serieName}`
                  : 'Karta'
              }
              teams={data.teams}
            />
          </CustomCatchBoundary>
        )
      }}
    </Await>
  )
}
