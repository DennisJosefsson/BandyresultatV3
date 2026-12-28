import { TriangleAlertIcon } from 'lucide-react'
import { createFileRoute, getRouteApi } from '@tanstack/react-router'
import { getErrors } from './-functions/ErrorFunctions/getErrors'
import { getCronJobs } from './-functions/CronJobFunctions/cronJobs'
import StatusTile from './-components/Start/StatusTile'
import ErrorList from './-components/Start/ErrorList'
import CronJobList from './-components/Start/CronJobList'

const dashboardRoute = getRouteApi('/_layout/dashboard')

export const Route = createFileRoute('/_layout/dashboard/')({
  loader: async () => {
    const errors = await getErrors()
    const cronJobs = await getCronJobs()
    if (!errors || !cronJobs) throw new Error('Missing errors data')

    return { errors, cronJobs }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { errors, cronJobs } = Route.useLoaderData()
  const { todaysUnplayedGamesCount, earlierUnplayedGamesCount } = dashboardRoute.useLoaderData()

  const failedJobs = cronJobs.filter((job) => job.status === 'failed').length

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        <StatusTile
          title="Cronjobb"
          value={
            failedJobs > 0 ? (
              <>
                <TriangleAlertIcon className="size-5" aria-hidden="true" />
                {failedJobs} fel
              </>
            ) : (
              'Inga fel'
            )
          }
          description={`${cronJobs.length} aktiva jobb`}
          alert={failedJobs > 0}
        />
        <StatusTile title="Fel" value={errors.lastWeekCount} description="senaste 7 dagarna" />
        <Route.Link
          to="/dashboard/games/$today"
          params={{ today: 'true' }}
          search={(prev) => ({ women: prev.women })}
        >
          <StatusTile
            title="Dagens matcher"
            value={todaysUnplayedGamesCount}
            description="saknar resultat"
            className="transition-colors hover:bg-muted"
          />
        </Route.Link>
        <Route.Link
          to="/dashboard/games/$today"
          params={{ today: 'false' }}
          search={(prev) => ({ women: prev.women })}
        >
          <StatusTile
            title="Tidigare matcher"
            value={earlierUnplayedGamesCount}
            description="saknar resultat"
            className="transition-colors hover:bg-muted"
          />
        </Route.Link>
      </div>

      <ErrorList backend={errors.backend} frontend={errors.frontend} />
      <CronJobList jobs={cronJobs} />
    </div>
  )
}
