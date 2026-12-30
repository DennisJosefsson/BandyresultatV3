import type { ComponentProps } from 'react'
import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from '@tanstack/react-router'
import SeasonMessage from '../-components/SeasonMessage'
import SerieStart from '../-components/StartPages/SerieStart'
import { validateGroup } from '../-functions/validateGroup'

export const Route = createFileRoute(
  '/_layout/seasons/$year/$group/',
)({
  loaderDeps: ({ search: { women } }) => ({ women }),
  loader: async ({
    params: { year, group },
    deps: { women },
  }) => {
    const data = await validateGroup({
      data: { year, group, women },
    })

    if (!data)
      throw new Error('Missing groupValidation data')

    return data
  },
  component: RouteComponent,
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.meta.title ??
          'Bandyresultat - Sektioner',
      },
      {
        name: 'description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Sektioner',
      },
      {
        property: 'og:description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Sektioner',
      },
      {
        property: 'og:title',
        content:
          loaderData?.meta.title ??
          'Bandyresultat - Sektioner',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content:
          loaderData?.meta.url ??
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
  const data = Route.useLoaderData()
  if (data.status === 404) {
    return <SeasonMessage message={data.message} />
  }
  return (
    <CustomCatchBoundary id="groupIndexRoute">
      <IndexRoute
        serieName={data.serieName}
        hasStatic={data.hasStatic}
      />
    </CustomCatchBoundary>
  )
}

function IndexRoute(
  serie: ComponentProps<typeof SerieStart>,
) {
  const matches = useChildMatches()

  if (matches.length === 0) {
    return <SerieStart {...serie} />
  }
  return <Outlet />
}
