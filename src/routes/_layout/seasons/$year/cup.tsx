import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import {
  Outlet,
  createFileRoute,
  useChildMatches,
  useLoaderData,
} from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import CupRows from './-components/StartPages/CupRows'
import CupMenubar from './-components/Menubar/CupMenubar'

export const Route = createFileRoute(
  '/_layout/seasons/$year/cup',
)({
  beforeLoad: () => {
    return { sidebarSection: 'cup' }
  },
  staticData: { breadcrumb: 'Cup' },
  head: ({ match }) => {
    const seasonYear = match.context.seasonYear
    const women = match.search.women
    return {
      meta: [
        {
          title: `Bandyresultat - Cuper ${women ? 'damer' : 'herrar'} ${seasonYear}`,
        },
        {
          property: 'og:description',
          content: `Bandycuper för ${women ? 'damer' : 'herrar'} säsongen ${seasonYear}`,
        },
        {
          property: 'og:title',
          content: `Bandyresultat - Cuper ${women ? 'damer' : 'herrar'} ${seasonYear}`,
        },
        {
          property: 'og:type',
          content: 'website',
        },
        {
          property: 'og:url',
          content: `https://bandyresultat.se/seasons/${match.params.year}/cup?women=${women}`,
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
  return (
    <CustomCatchBoundary id="cup">
      <CupMenubar />
      <Cup />
    </CustomCatchBoundary>
  )
}

function Cup() {
  const data = useLoaderData({
    from: '/_layout/seasons/$year',
  })
  const childMatches = useChildMatches()

  if (childMatches.length === 0) {
    return (
      <div className="@container/records">
        <RecordPage title="Cuper">
          {data.status === 200 && data.cups.length > 0 ? (
            <CupRows />
          ) : (
            <p className="text-base font-normal">
              Det finns inga cuper inlagda för den här säsongen.
            </p>
          )}
        </RecordPage>
      </div>
    )
  }
  return (
    <div>
      <Outlet />
    </div>
  )
}
