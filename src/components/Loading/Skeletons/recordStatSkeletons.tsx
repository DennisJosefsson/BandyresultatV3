import { Skeleton } from '@/components/base/ui/skeleton'

/** The shape of a RecordList: a record holder and the rows below. */
export function RecordListSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div>
      <Skeleton className="mb-2 h-5 w-32" />
      <div className="border bg-card">
        <Skeleton className="h-20" />
        {Array.from({ length: rows - 1 }).map((_, index) => (
          <div key={index} className="flex h-13 items-center gap-3 border-t px-4">
            <Skeleton className="size-7" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="ml-auto h-4 w-8" />
          </div>
        ))}
      </div>
    </div>
  )
}
