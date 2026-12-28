import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import { logError } from '@/lib/middlewares/errors/logError'
import {
  Outlet,
  createFileRoute,
} from '@tanstack/react-router'
import DashboardMenu from './dashboard/-components/DashboardMenu'
import { authStateFn } from './dashboard/-functions/authStateFn'
import { getDashboardData } from './dashboard/-functions/getDashboardData'

export const Route = createFileRoute('/_layout/dashboard')({
  beforeLoad: async () => {
    const { isAdmin } = await authStateFn()

    if (!isAdmin) {
      const errorData = {
        name: 'Unauthorized',
        message:
          'Du måste vara inloggad för att se denna sidan',
        body: 'Ingen stack',
        origin: 'Dashboard',
        date: new Date().toISOString(),
        backend: false,
      }
      await logError({ data: errorData })

      throw Route.redirect({
        to: '/unauthorized',
        search: (prev) => ({ women: prev.women ?? false }),
        state: {
          redirectCause:
            'Du måste vara inloggad för att se denna sida.',
        },
      })
    }

    return
  },
  loader: async () => {
    const data = await getDashboardData()

    if (!data) throw new Error('Missing dashboard data.')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const unplayedGames = Route.useLoaderData({
    select: (s) =>
      s.todaysUnplayedGamesCount +
      s.earlierUnplayedGamesCount,
  })

  return (
    <div>
      <DashboardMenu unplayedGames={unplayedGames} />

      <CustomCatchBoundary id="dashboard">
        <div className="m-2">
          <Outlet />
        </div>
      </CustomCatchBoundary>
    </div>
  )
}
