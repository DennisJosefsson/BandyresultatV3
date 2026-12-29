import { Skeleton } from '@/components/base/ui/skeleton'

const SingleTeamTablesSkeleton = () => {
  return (
    <div className="mt-2 max-w-7xl sm:mt-4">
      <Skeleton className="mb-4 h-7 w-60" />
      <Skeleton className="h-96" />
    </div>
  )
}

export default SingleTeamTablesSkeleton
