import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { Skeleton } from '@/components/base/ui/skeleton'
import { Button } from '@/components/base/ui/button'
import { LeagueTableSkeleton } from './LeagueTableSkeleton'

const SingleTeamSeasonSkeleton = () => {
  return (
    <div className="@container mt-2 flex flex-col gap-2 sm:mt-4">
      <div className="flex flex-row items-center justify-center gap-10">
        <Button variant="ghost" size="icon" aria-label="Gå till föregående säsong">
          <ArrowLeftIcon className="size-3 lg:size-6" />
          <span className="sr-only">Tidigare säsong</span>
        </Button>

        <span className="w-24 text-center text-sm font-semibold md:text-base">
          <Skeleton className="h-7 w-full" />
        </span>

        <Button variant="ghost" size="icon" aria-label="Gå till nästa säsong">
          <ArrowRightIcon className="size-3 lg:size-6" />
          <span className="sr-only">Senare säsong</span>
        </Button>
      </div>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <LeagueTableSkeleton />
      </div>
    </div>
  )
}

export default SingleTeamSeasonSkeleton
