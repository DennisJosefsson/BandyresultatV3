import { Button } from '@/components/base/ui/button'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { useGetFirstAndLastSeason } from '../-hooks/useGetFirstAndLastSeason'

/** The dates of an interval are only right for the season they were chosen in. */
const withoutInterval = <T extends object>(prev: T) => ({
  ...prev,
  start: undefined,
  end: undefined,
})

const SeasonHeader = () => {
  const women = useSearch({
    from: '__root__',
    select: (search) => search.women,
  })
  const seasons = useGetFirstAndLastSeason()
  const firstSeason = women
    ? seasons.firstWomenSeason
    : seasons.firstSeason
  const lastSeason = women
    ? seasons.lastWomenSeason
    : seasons.lastSeason

  const year = useParams({
    from: '/_layout/seasons/$year',
    select: (params) => params.year,
  })

  return (
    <div className="flex items-center justify-center gap-10">
      <Link
        to="."
        search={withoutInterval}
        params={{
          year:
            year === firstSeason ? lastSeason : year - 1,
        }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-3 lg:size-6"
          aria-label="Gå till föregående säsong"
        >
          <ArrowLeftIcon className="size-3 lg:size-6" />
          <span className="sr-only">Tidigare säsong</span>
        </Button>
      </Link>
      <span className="w-24 text-center text-sm font-semibold md:text-base">
        {year > 1963 ? `${year - 1}/${year}` : `${year}`}
      </span>
      <Link
        to="."
        search={withoutInterval}
        params={{
          year:
            year === lastSeason ? firstSeason : year + 1,
        }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-3 lg:size-6"
          aria-label="Gå till nästa säsong"
        >
          <ArrowRightIcon className="size-3 lg:size-6" />
          <span className="sr-only">Senare säsong</span>
        </Button>
      </Link>
    </div>
  )
}

export default SeasonHeader
