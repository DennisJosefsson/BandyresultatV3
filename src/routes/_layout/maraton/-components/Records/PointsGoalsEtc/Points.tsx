import PointsGoalsSkeleton from '@/components/Loading/Skeletons/PointsGoalsSkeleton'
import { Await, getRouteApi } from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import PointsGoals from './PointsGoals'

const route = getRouteApi('/_layout/maraton/records/points')

const Points = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })

  return (
    <Await
      promise={promiseData}
      fallback={<PointsGoalsSkeleton title="Poäng" />}
    >
      {(data) => {
        if (!data) return null
        return (
          <RecordPage title="Poäng">
            <PointsGoals data={data.points} />
          </RecordPage>
        )
      }}
    </Await>
  )
}

export default Points
