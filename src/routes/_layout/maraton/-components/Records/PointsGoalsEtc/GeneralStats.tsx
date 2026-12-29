import { Await, getRouteApi } from '@tanstack/react-router'
import GeneralStatsSkeleton from '@/components/Loading/Skeletons/GeneralStatsSkeleton'
import { statRows } from '../recordRows'
import { RecordList } from '@/components/Common/Records/RecordList'
import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'

const route = getRouteApi('/_layout/maraton/records/stats')

const GeneralStats = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })
  const women = route.useSearch({ select: (s) => s.women })

  return (
    <Await promise={promiseData} fallback={<GeneralStatsSkeleton />}>
      {(data) => {
        if (!data) return null
        const stats = data.generalStats
        if (women) {
          return (
            <RecordPage title="Statistik">
              <RecordSection columns={2}>
                <RecordList title="Säsonger" rows={statRows(stats.allSeasons)} />
                <RecordList title="Slutspel" rows={statRows(stats.allPlayoffs)} />
                <RecordList title="SM-guld" rows={statRows(stats.golds)} />
                <RecordList title="Spelade SM-finaler" rows={statRows(stats.finals)} />
              </RecordSection>
            </RecordPage>
          )
        }

        return (
          <RecordPage title="Statistik">
            <RecordSection title="Säsonger" columns={2}>
              <RecordList title="Säsonger sedan 1931" rows={statRows(stats.firstDivSeasons)} />
              <RecordList title="Säsonger totalt" rows={statRows(stats.allSeasons)} />
            </RecordSection>
            <RecordSection title="Slutspel" columns={2}>
              <RecordList title="Slutspel sedan 1931" rows={statRows(stats.firstDivPlayoffs)} />
              <RecordList title="Slutspel totalt" rows={statRows(stats.allPlayoffs)} />
            </RecordSection>
            <RecordSection title="SM-finaler" columns={2}>
              <RecordList title="SM-guld" rows={statRows(stats.golds)} />
              <RecordList title="Spelade SM-finaler" rows={statRows(stats.finals)} />
            </RecordSection>
          </RecordPage>
        )
      }}
    </Await>
  )
}

export default GeneralStats
