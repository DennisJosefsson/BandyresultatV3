import { Skeleton } from '@/components/base/ui/skeleton'
import { RecordPage } from '@/components/Common/Records/RecordLayout'

const SeasonGameListSkeleton = () => {
  return (
    <div className="@container/records">
      <RecordPage title="Matcher">
        <div className="grid grid-cols-1 gap-2 @2xl/records:grid-cols-2 @5xl/records:grid-cols-3">
          {Array.from({ length: 12 }).map((_i, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      </RecordPage>
    </div>
  )
}

export default SeasonGameListSkeleton
