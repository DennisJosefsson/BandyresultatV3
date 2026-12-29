import { Await, getRouteApi } from '@tanstack/react-router'
import ScoredSkeleton from '@/components/Loading/Skeletons/ScoredSkeleton'
import PointsGoals from './PointsGoals'
import { gameRows } from '../recordRows'
import { RecordList } from '@/components/Common/Records/RecordList'
import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'

const route = getRouteApi('/_layout/maraton/records/scored')

const Scored = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })

  return (
    <Await promise={promiseData} fallback={<ScoredSkeleton />}>
      {(data) => {
        if (!data) return null
        const { maxGoalGames, minGoalGames, ...rest } = data.scored

        const maxGames =
          maxGoalGames.gameArray.length > 12
            ? maxGoalGames.gameArray.slice(0, 10)
            : maxGoalGames.gameArray
        const maxGamesSliced = maxGoalGames.gameArray.length > 12
        const minGames =
          minGoalGames.gameArray.length > 12
            ? minGoalGames.gameArray.slice(0, 10)
            : minGoalGames.gameArray
        const minGamesSliced = minGoalGames.gameArray.length > 12
        return (
          <RecordPage title="Gjorda mål">
            <RecordSection title="Matcher" columns={2}>
              <RecordList
                title="Elitseriematcher med flest antal mål"
                rows={gameRows(maxGames)}
                footnote={
                  maxGamesSliced
                    ? `Totalt ${maxGoalGames.gameCount} matcher med ${maxGoalGames.arrayEndGoals} mål.`
                    : null
                }
              />
              <RecordList
                title="Elitseriematcher med minst antal mål"
                rows={gameRows(minGames)}
                footnote={
                  minGamesSliced
                    ? `Totalt ${minGoalGames.gameCount} matcher med ${minGoalGames.arrayEndGoals} mål.`
                    : null
                }
              />
            </RecordSection>
            <PointsGoals data={rest} />
          </RecordPage>
        )
      }}
    </Await>
  )
}

export default Scored
