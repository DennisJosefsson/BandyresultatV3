import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'

const SeasonStatsSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Statistik">
        <RecordSection columns={2}>
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </RecordSection>
        <RecordSection title="Matcher">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </RecordSection>
      </RecordPage>
    </div>
  )
}

export default SeasonStatsSkeleton
