import { Skeleton } from '@/components/base/ui/skeleton'

const SingleTeamSkeleton = () => {
  return (
    <div className="mt-2 flex w-full items-center gap-3 sm:gap-5">
      <Skeleton className="size-12 shrink-0 sm:size-16" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-5 w-28" />
      </div>
    </div>
  )
}

export default SingleTeamSkeleton
