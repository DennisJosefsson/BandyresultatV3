import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import { createFileRoute } from '@tanstack/react-router'
import TeamSeasons from '../-components/TeamSeasons'
import { getTeamSeasons } from '../-functions/teamSeasons'

export const Route = createFileRoute(
  '/_layout/teams/$teamId/seasons/',
)({
  loader: async ({ params }) => {
    const data = await getTeamSeasons({
      data: params.teamId,
    })
    if (!data) {
      throw new Error('Något gick fel.')
    }
    return data
  },
  component: RouteComponent,
  staticData: { breadcrumb: 'Säsonger' },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.meta.title ??
          'Bandyresultat - Lagsäsonger',
      },
      {
        name: 'description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Lagsäsonger',
      },
      {
        property: 'og:description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Lagsäsonger',
      },
      {
        property: 'og:title',
        content:
          loaderData?.meta.title ??
          'Bandyresultat - Lagsäsonger',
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
  return (
    <CustomCatchBoundary id="teamseasons">
      <TeamSeasons />
    </CustomCatchBoundary>
  )
}
