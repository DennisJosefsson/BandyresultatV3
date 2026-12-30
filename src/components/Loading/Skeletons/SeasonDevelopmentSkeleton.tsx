import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'
import { LeagueTableSkeleton } from './LeagueTableSkeleton'

const SeasonDevelopmentSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Utveckling">
        <div className="@container/dev">
          <Skeleton className="mx-auto h-16 w-full max-w-200" />
          <div className="mt-6 grid grid-cols-1 gap-6 @min-[61.5rem]/dev:grid-cols-[18rem_1fr]">
            <Skeleton className="h-72" />
            <div className="@min-[61.5rem]/dev:mt-10">
              <LeagueTableSkeleton />
            </div>
          </div>
        </div>
      </RecordPage>
    </div>
  )
}

export default SeasonDevelopmentSkeleton
