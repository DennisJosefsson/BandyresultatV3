import { zd } from '@/lib/utils/zod'
import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from '@tanstack/react-router'
import SeasonMessage from '../-components/SeasonMessage'
import CupStart from '../-components/StartPages/CupStart'
import { getCompetition } from './-functions/getCompetition'

export const Route = createFileRoute(
  '/_layout/seasons/$year/cup/$competitionName',
)({
  loaderDeps: ({ search: { women } }) => ({ women }),
  params: {
    parse: (params) => ({
      competitionName: zd
        .string()
        .parse(params.competitionName),
    }),
    stringify: ({ competitionName }) => ({
      competitionName: `${competitionName.replaceAll(' ', '_')}`,
    }),
  },
  loader: async ({
    deps: { women },
    params: { competitionName },
    context: { seasonYear },
  }) => {
    const data = await getCompetition({
      data: {
        competitionName,
        seasonYear,
        women,
      },
    })

    if (!data) throw new Error('Missing competition data')

    return { data }
  },

  staticData: {
    breadcrumb: (match) =>
      match.params.competitionName.replaceAll('_', ' ') ??
      'Cup',
  },
  head: ({ match }) => {
    const seasonYear = match.context.seasonYear
    const women = match.search.women
    return {
      meta: [
        {
          title: `Bandyresultat - ${
            match.params.competitionName.replaceAll(
              '_',
              ' ',
            ) ?? 'Cup'
          } ${women ? 'damer' : 'herrar'} ${seasonYear}`,
        },
        {
          property: 'og:description',
          content: `Bandyresultat - Tabeller, matcher och slutspel i ${
            match.params.competitionName.replaceAll(
              '_',
              ' ',
            ) ?? 'Cup'
          } ${women ? 'damer' : 'herrar'} ${seasonYear}`,
        },
        {
          property: 'og:title',
          content: `Bandyresultat - ${
            match.params.competitionName.replaceAll(
              '_',
              ' ',
            ) ?? 'Cup'
          } ${women ? 'damer' : 'herrar'} ${seasonYear}`,
        },
        {
          property: 'og:type',
          content: 'website',
        },
        {
          property: 'og:url',
          content: `https://bandyresultat.se/seasons/${match.params.year}/cup/${match.params.competitionName}?women=${women}`,
        },
        {
          property: 'og:image',
          content:
            'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
        },
      ],
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const childMatches = useChildMatches()
  const data = Route.useLoaderData({
    select: (dataItem) => {
      if (!dataItem) {
        console.log(dataItem)
        throw new Error('dataItem is undefined')
      }
      return dataItem.data
    },
  })

  if (data.status === 404) {
    return <SeasonMessage message={data.message} />
  }

  if (childMatches.length === 0) {
    return (
      <CupStart name={data.competition.competitionName} />
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-row justify-center">
        <span className="text-sm sm:text-base font-semibold">
          {data.competition.competitionName}
        </span>
      </div>
      <Outlet />
    </div>
  )
}
