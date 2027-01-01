import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import Loading from '@/components/Loading/Loading'
import { seasonIdCheck } from '@/lib/utils/utils'
import { zd } from '@/lib/utils/zod'
import {
  Outlet,
  createFileRoute,
  notFound,
  useChildMatches,
} from '@tanstack/react-router'
import SeasonNotFound from './$year/-components/StartPages/SeasonNotFound'
import SeasonStart from './$year/-components/StartPages/SeasonStart'
import SeasonHeader from './$year/-components/SeasonHeader'
import { getGroups } from './$year/-functions/getGroups'
import { getSeason } from './-functions/getSeason'

export const Route = createFileRoute(
  '/_layout/seasons/$year',
)({
  params: {
    parse: (params) => ({
      year: zd
        .number()
        .int()
        .min(1907)
        .parse(Number(params.year)),
    }),
    stringify: ({ year }) => ({
      year: `${year}`,
    }),
  },
  beforeLoad: async ({
    params: { year },
    search: { women },
    context: { queryClient },
  }) => {
    const seasonYear = seasonIdCheck.safeParse(year)
    if (seasonYear.error) {
      throw notFound({
        data: 'Felaktigt säsongs-id.',
      })
    }

    if (!seasonYear.data) {
      throw notFound({
        data: 'Felaktigt säsongs-id.',
      })
    }

    // This runs on every navigation within the season, also when only the
    // search params change. A missing season is not kept, as it may be added.
    const season = await queryClient.fetchQuery({
      queryKey: ['season', { year, women }],
      queryFn: async () =>
        (await getSeason({ data: { women, year } })) ?? null,
      staleTime: (query) => (query.state.data ? Infinity : 0),
    })
    if (!season) {
      throw notFound({
        data: 'Säsongen finns inte.',
      })
    }

    return {
      sidebarSection: 'year',
      seasonYear: seasonYear.data,
    }
  },
  loaderDeps: ({ search: { women } }) => ({ women }),

  loader: async ({ params, deps, abortController }) => {
    const data = await getGroups({
      data: { year: params.year, women: deps.women },
      signal: abortController.signal,
    })

    if (!data) throw new Error('Missing groups data')

    return data
  },
  staticData: {
    breadcrumb: (match) => {
      return match.context.seasonYear ?? 'Säsong'
    },
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.meta.title ??
          'Bandyresultat - Säsong',
      },
      {
        name: 'description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Säsong',
      },
      {
        property: 'og:description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Säsong',
      },
      {
        property: 'og:title',
        content:
          loaderData?.meta.title ??
          'Bandyresultat - Säsong',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content:
          loaderData?.meta.url ??
          'https://www.bandyresultat.se/seasons',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),
  component: Season,
  notFoundComponent: (opts) => (
    <SeasonNotFound {...opts} />
  ),
  pendingComponent: () => <Loading page="singleSeason" />,
})

function Season() {
  const childMatches = useChildMatches()
  if (childMatches.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <SeasonHeader />
        <SeasonStart />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <CustomCatchBoundary id="Enskild säsong">
        <div className="xs:gap-2 mt-2 flex flex-col gap-1 px-0.5 sm:mt-4 md:gap-4">
          <SeasonHeader />
          <Outlet />
        </div>
      </CustomCatchBoundary>
    </div>
  )
}
