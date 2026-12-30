import type { NotFoundRouteProps } from '@tanstack/react-router'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { PageMessage } from '@/components/Common/PageMessage'
import { useGetFirstAndLastSeason } from '../../-hooks/useGetFirstAndLastSeason'

const formatSeason = (year: number) => (year > 1963 ? `${year - 1}/${year}` : `${year}`)

const buttonLink =
  'border bg-card px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'

/** Women's seasons begin later, so the switch from men can lead to an empty one. */
const SeasonNotFound = ({ data }: NotFoundRouteProps) => {
  const women = useSearch({ from: '__root__', select: (search) => search.women })
  const year = Number(useParams({ strict: false, select: (params) => params.year }))
  const { firstSeason, firstWomenSeason } = useGetFirstAndLastSeason()

  if (women && year >= firstSeason && year < firstWomenSeason) {
    return (
      <div className="@container/records">
        <h1 className="font-header text-2xl font-semibold tracking-tight @3xl/records:text-3xl">
          Inga dammatcher {formatSeason(year)}
        </h1>
        <PageMessage>
          Damernas första säsong var {formatSeason(firstWomenSeason)}. Det finns därför inga matcher
          eller tabeller för damer den här säsongen.
        </PageMessage>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/seasons/$year"
            params={{ year: firstWomenSeason }}
            search={{ women: true }}
            className={buttonLink}
          >
            Damernas första säsong
          </Link>
          <Link
            to="/seasons/$year"
            params={{ year }}
            search={{ women: false }}
            className={buttonLink}
          >
            Herrarnas säsong {formatSeason(year)}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <PageMessage>
      {typeof data === 'string' ? data : 'Den länken finns inte.'} Hitta en annan säsong i{' '}
      <Link to="/seasons" search={{ women }} className="underline">
        säsongslistan
      </Link>
      .
    </PageMessage>
  )
}

export default SeasonNotFound
