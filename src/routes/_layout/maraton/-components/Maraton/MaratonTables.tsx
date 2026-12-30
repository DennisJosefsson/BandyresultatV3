import { Await, getRouteApi } from '@tanstack/react-router'
import MaratonSkeleton from '@/components/Loading/Skeletons/MaratonSkeleton'
import { LeagueTable } from '@/components/Common/Tables/LeagueTable'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import MaratonTableLinks from './MaratonTableLinks'

const route = getRouteApi('/_layout/maraton/table/$maratonTable')

const MaratonTable = () => {
  const promiseData = route.useLoaderData({ select: (s) => s.data })
  const table = route.useParams({ select: (p) => p.maratonTable })
  const women = route.useSearch({ select: (s) => s.women })

  return (
    <RecordPage
      title={`Maratontabell ${women ? 'damer' : 'herrar'}`}
      actions={<MaratonTableLinks />}
    >
      <Await promise={promiseData} fallback={<MaratonSkeleton />}>
        {(data) => {
          if (!data) return null
          const { allTables, homeTables, awayTables } = data.tables
          const rows = { all: allTables, home: homeTables, away: awayTables }[table]
          return <LeagueTable rows={rows} showSeasons />
        }}
      </Await>
    </RecordPage>
  )
}

export default MaratonTable
