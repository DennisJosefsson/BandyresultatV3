import { RecordSection } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'
import { RecordListSkeleton } from './recordStatSkeletons'

const SingleTeamStatsSkeleton = () => {
  return (
    <div className="@container/records mt-2 sm:mt-4">
      <div className="flex max-w-7xl flex-col gap-10 pb-10">
        <Skeleton className="h-56 @5xl/records:h-28" />
        <RecordSection title="Matcher i rad">
          {Array.from({ length: 5 }).map((_, index) => (
            <RecordListSkeleton key={index} rows={5} />
          ))}
        </RecordSection>
      </div>
    </div>
  )
}

export default SingleTeamStatsSkeleton
