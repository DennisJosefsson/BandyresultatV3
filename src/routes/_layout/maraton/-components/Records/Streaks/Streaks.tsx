import { Await, getRouteApi } from '@tanstack/react-router'
import StreaksSkeleton from '@/components/Loading/Skeletons/StreaksSkeleton'
import { gameStreakRows, seasonStreakRows, unofficialChampionRows } from '../recordRows'
import { RecordList } from '@/components/Common/Records/RecordList'
import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'

const route = getRouteApi('/_layout/maraton/records/streaks')

const Streaks = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })
  return (
    <Await promise={promiseData} fallback={<StreaksSkeleton />}>
      {(data) => {
        if (!data) return null
        const streaks = data.streaks
        return (
          <RecordPage title="Rekordsviter">
            <RecordSection title="Matcher i rad">
              <RecordList title="Utan förlust" rows={gameStreakRows(streaks.unbeatenStreak)} />
              <RecordList title="Med vinst" rows={gameStreakRows(streaks.winStreak)} />
              <RecordList title="Med oavgjort" rows={gameStreakRows(streaks.drawStreak)} />
              <RecordList title="Med förlust" rows={gameStreakRows(streaks.losingStreak)} />
              <RecordList title="Utan seger" rows={gameStreakRows(streaks.noWinStreak)} />
            </RecordSection>
            <RecordSection title="Säsonger i rad">
              <RecordList title="Finaler" rows={seasonStreakRows(streaks.finalStreak)} />
              <RecordList title="SM-guld" rows={seasonStreakRows(streaks.finalWinStreak)} />
              <RecordList title="Slutspel" rows={seasonStreakRows(streaks.playoffStreak)} />
            </RecordSection>
            <RecordSection title="Inofficiella svenska mästare">
              <RecordList
                title="Senaste mästarna"
                rows={unofficialChampionRows(streaks.currInoffChamp.gameArray)}
                footnote={
                  <>
                    Totalt {streaks.currInoffChamp.count}{' '}
                    <a
                      href="https://sv.wikipedia.org/wiki/Inofficiella_v%C3%A4rldsm%C3%A4sterskapet_i_fotboll"
                      target="_blank"
                      rel="noreferrer"
                      className="text-foreground underline underline-offset-2"
                    >
                      &quot;mästare&quot;
                    </a>{' '}
                    sedan finalen 2000.
                  </>
                }
              />
            </RecordSection>
          </RecordPage>
        )
      }}
    </Await>
  )
}

export default Streaks
