import { Skeleton } from '@/components/base/ui/skeleton'

const SeasonListSkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-2 @2xl/records:grid-cols-2 @5xl/records:grid-cols-3">
      {Array.from({ length: 12 }).map((_i, index) => (
        <Skeleton key={index} className="h-10.5 w-full @max-[19rem]/records:h-21" />
      ))}
    </div>
  )
}

export default SeasonListSkeleton
