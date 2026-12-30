import { mapFrame } from '@/components/Common/Map/mapStyles'
import { Skeleton } from '@/components/base/ui/skeleton'

const SeasonMapSkeleton = () => {
  return (
    <div className={mapFrame}>
      <Skeleton className="h-full w-full" />
    </div>
  )
}

export default SeasonMapSkeleton
