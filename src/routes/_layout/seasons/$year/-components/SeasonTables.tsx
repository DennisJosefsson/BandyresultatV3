import { Await, getRouteApi } from '@tanstack/react-router'
import SeasonTableSkeleton from '@/components/Loading/Skeletons/SeasonTableSkeleton'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import SeasonTableLinks from './Tables/SeasonTableLinks'
import SeasonMessage from './SeasonMessage'

const route = getRouteApi('/_layout/seasons/$year/$group/tables/$table')

const SeasonTables = () => {
  const promiseData = route.useLoaderData({
    select: (s) => s.data,
  })
  return (
    <Await promise={promiseData} fallback={<SeasonTableSkeleton />}>
      {(data) => {
        if (!data) return null
        if (data.status === 404) {
          return <SeasonMessage message={data.message} />
        }
        const { serie } = data
        return (
          <div className="@container/records">
            <RecordPage
              title={`Serietabell ${serie.serieName}`}
              actions={<SeasonTableLinks hasStatic={Boolean(serie.hasStatic)} />}
            >
              <SerieTable
                rows={serie.tableArray}
                dividers={serie.serieStructure}
                comment={serie.comment}
                emptyText="Serietabeller saknas för denna säsong."
              />
            </RecordPage>
          </div>
        )
      }}
    </Await>
  )
}

export default SeasonTables
