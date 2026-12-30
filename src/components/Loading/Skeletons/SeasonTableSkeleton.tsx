import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'
import { LeagueTableSkeleton } from './LeagueTableSkeleton'

const SeasonTableSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Serietabell" actions={<Skeleton className="h-9 w-45" />}>
        <LeagueTableSkeleton />
      </RecordPage>
    </div>
  )
}

export default SeasonTableSkeleton
