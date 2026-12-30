import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'

const SeasonPlayoffSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Slutspel">
        <div className="flex flex-col gap-8">
          <Skeleton className="h-36 w-full @4xl/records:mx-auto @4xl/records:w-1/2" />
          <div className="grid grid-cols-1 gap-3 @md/records:grid-cols-2 @4xl/records:mx-auto @4xl/records:w-1/2">
            {Array.from({ length: 2 }).map((_i, index) => (
              <Skeleton key={index} className="h-32 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 @md/records:grid-cols-2 @4xl/records:grid-cols-4">
            {Array.from({ length: 4 }).map((_i, index) => (
              <Skeleton key={index} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </RecordPage>
    </div>
  )
}

export default SeasonPlayoffSkeleton
