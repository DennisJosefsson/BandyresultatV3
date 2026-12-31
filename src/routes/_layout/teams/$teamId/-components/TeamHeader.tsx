import { StarIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { breakAfterSlash } from '@/lib/utils/breakAfterSlash'
import { useCookies } from '@/lib/contexts/cookieContext'
import TeamLogo from '@/components/Common/TeamLogo'

const route = getRouteApi('/_layout/teams/$teamId')

const TeamHeader = () => {
  const data = route.useLoaderData()
  const teamId = route.useParams({ select: (params) => params.teamId })
  const { favTeams, setFavTeams } = useCookies()
  if (data.status === 404) return null

  const { teamname, city, women } = data.team
  const isFavourite = favTeams.includes(teamId)

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 items-center gap-3 @sm/records:gap-5">
        <TeamLogo
          className="size-12 shrink-0 object-scale-down @sm/records:size-16 @3xl/records:size-20"
          size={128}
          logoId={teamname.logo?.logoId}
          hasDark={teamname.logo?.hasDark}
        />
        <div className="min-w-0">
          <h1 className="font-header text-xl/tight font-semibold tracking-tight wrap-break-word @sm/records:text-2xl/tight @3xl/records:text-3xl/tight">
            {breakAfterSlash(teamname.name)}
          </h1>
          <p className="mt-1 text-sm font-normal text-muted-foreground">
            {[city, women ? 'damer' : 'herrar'].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={isFavourite}
        onClick={() =>
          setFavTeams(isFavourite ? favTeams.filter((id) => id !== teamId) : [...favTeams, teamId])
        }
        className="flex items-center gap-2 border bg-card px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <StarIcon aria-hidden="true" className={cn('size-4', isFavourite && 'fill-current')} />
        Favoritlag
      </button>
    </header>
  )
}

export default TeamHeader
