import PointsGoalsSkeleton from '@/components/Loading/Skeletons/PointsGoalsSkeleton'
import { Await, getRouteApi } from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import PointsGoals from './PointsGoals'

const route = getRouteApi(
  '/_layout/maraton/records/conceded',
)

const Conceded = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })

  return (
    <Await
      promise={promiseData}
      fallback={<PointsGoalsSkeleton title="Insläppta mål" />}
    >
      {(data) => {
        if (!data) return null
        return (
          <RecordPage title="Insläppta mål">
            <PointsGoals data={data.conceded} />
          </RecordPage>
        )
      }}
    </Await>
  )
}

export default Conceded
