import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import PlayoffMenubar from './-components/Menubar/PlayoffMenubar'
import PlayoffLinks from './-components/StartPages/PlayoffLinks'

export const Route = createFileRoute(
  '/_layout/seasons/$year/playoff',
)({
  beforeLoad: () => {
    return { sidebarSection: 'playoff' }
  },
  staticData: { breadcrumb: 'Slutspel' },
  head: () => ({
    meta: [
      {
        title: 'Bandyresultat - Slutspel',
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <CustomCatchBoundary id="playoff">
      <Playoff />
    </CustomCatchBoundary>
  )
}

function Playoff() {
  const childMatches = useChildMatches()
  if (childMatches.length === 0) {
    return (
      <div className="@container/records">
        <RecordPage title="Slutspel">
          <PlayoffLinks />
        </RecordPage>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <PlayoffMenubar />

      <div>
        <Outlet />
      </div>
    </div>
  )
}
