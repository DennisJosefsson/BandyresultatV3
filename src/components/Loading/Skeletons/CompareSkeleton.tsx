import { RecordPage, RecordSection } from '@/components/Common/Records/RecordLayout'
import { Skeleton } from '@/components/base/ui/skeleton'

const CompareSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Inbördes möten">
        <Skeleton className="h-52" />
        <Skeleton className="h-64" />
        <RecordSection columns={2}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </RecordSection>
      </RecordPage>
    </div>
  )
}

export default CompareSkeleton
