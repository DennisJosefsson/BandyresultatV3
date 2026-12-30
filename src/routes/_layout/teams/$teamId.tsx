import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import Loading from '@/components/Loading/Loading'
import { PageMessage } from '@/components/Common/PageMessage'
import { useSidebar } from '@/components/base/ui/sidebar'
import { zd } from '@/lib/utils/zod'
import {
  Link,
  Navigate,
  Outlet,
  createFileRoute,
  useChildMatches,
} from '@tanstack/react-router'
import TeamHeader from './$teamId/-components/TeamHeader'
import TeamMenu from './$teamId/-components/TeamMenu'
import { getSingleTeam } from './$teamId/-functions/getSingleTeam'

export const Route = createFileRoute(
  '/_layout/teams/$teamId',
)({
  beforeLoad: () => {
    return { sidebarSection: 'singleTeam' }
  },
  params: {
    parse: (params) => ({
      teamId: zd
        .number()
        .int()
        .parse(Number(params.teamId)),
    }),
    stringify: ({ teamId }) => ({ teamId: `${teamId}` }),
  },
  loader: async ({ params }) => {
    const team = await getSingleTeam({
      data: params.teamId,
    })

    if (!team) throw new Error('Något oväntat gick fel.')
    return team
  },
  component: SingleTeam,
  pendingComponent: () => <Loading page="singleTeam" />,
  staticData: {
    breadcrumb: (match) =>
      match.loaderData?.breadCrumb ?? 'Lag',
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.meta.title ?? 'Bandyresultat - Lag',
      },
      {
        name: 'description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Lag',
      },
      {
        property: 'og:description',
        content:
          loaderData?.meta.description ??
          'Bandyresultat - Lag',
      },
      {
        property: 'og:title',
        content:
          loaderData?.meta.title ?? 'Bandyresultat - Lag',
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

function SingleTeam() {
  const { open, isMobile } = useSidebar()
  const data = Route.useLoaderData()
  const women = Route.useSearch({ select: (s) => s.women })

  const childMatches = useChildMatches()

  if (data.status === 404) {
    return (
      <PageMessage>
        Laget finns inte. Hitta ett annat i{' '}
        <Link
          to="/teams/list"
          search={{ women }}
          className="underline"
        >
          laglistan
        </Link>{' '}
        eller på{' '}
        <Link
          to="/teams/map"
          search={{ women }}
          className="underline"
        >
          kartan
        </Link>
        .
      </PageMessage>
    )
  }

  if (childMatches.length === 0) {
    return (
      <Navigate
        from={Route.fullPath}
        to="/teams/$teamId/tables"
        search={(prev) => ({ ...prev })}
        params={(prev) => ({ teamId: prev.teamId })}
      />
    )
  }

  return (
    <CustomCatchBoundary id="singleteam">
      <div className="@container/records mt-2 min-h-screen font-inter text-foreground">
        <div className="flex max-w-7xl flex-col gap-6">
          <TeamHeader />
          {isMobile || !open ? <TeamMenu /> : null}
          <Outlet />
        </div>
      </div>
    </CustomCatchBoundary>
  )
}
