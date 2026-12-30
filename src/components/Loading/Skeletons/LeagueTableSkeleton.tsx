import { Skeleton } from '@/components/base/ui/skeleton'

/** The shape of a LeagueTable. */
export function LeagueTableSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <div className="border bg-card px-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex h-10 items-center gap-3 border-t first:border-t-0">
          <Skeleton className="size-6" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="ml-auto h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}
