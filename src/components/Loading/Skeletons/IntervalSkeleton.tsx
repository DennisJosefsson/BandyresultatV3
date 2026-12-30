import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'
import { LeagueTableSkeleton } from './LeagueTableSkeleton'

const IntervalSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Intervall">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-14 w-full" />
          <LeagueTableSkeleton />
        </div>
      </RecordPage>
    </div>
  )
}

export default IntervalSkeleton
