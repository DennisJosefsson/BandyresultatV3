import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { breakAfterSlash } from '@/lib/utils/breakAfterSlash'
import TeamLogo from '@/components/Common/TeamLogo'
import { MapMarker, MarkerContent, MarkerPopup, MarkerTooltip } from '@/components/base/ui/map'

type TeamMarkerProps = {
  team: {
    teamId: number
    women: boolean | null
    lat: number
    long: number
    city: string
    teamname: {
      name: string
      logo?: { logoId: number; hasDark: boolean | null } | null
    }
  }
  countyName: string
  isSelected?: boolean
  /** Shown above the link to the team. */
  children?: ReactNode
}

/** A team on a map, with a box about it that opens on click. */
export function TeamMarker({ team, countyName, isSelected = false, children }: TeamMarkerProps) {
  const { name, logo } = team.teamname

  return (
    <MapMarker latitude={team.lat} longitude={team.long} label={name}>
      <MarkerContent>
        <div
          className={cn(
            'size-4 rounded-full border-2 border-white bg-orange-600 shadow-md',
            isSelected && 'size-5 border-4 border-black bg-white dark:border-white dark:bg-black',
          )}
        />
      </MarkerContent>
      <MarkerTooltip className="rounded-none text-sm">{name}</MarkerTooltip>
      <MarkerPopup className="w-52 rounded-none p-0 font-sans">
        <div className="flex items-center gap-3 p-3">
          <TeamLogo
            className="size-10 shrink-0 object-scale-down"
            size={128}
            logoId={logo?.logoId}
            hasDark={logo?.hasDark}
          />
          <div className="min-w-0">
            <p className="font-header text-sm/tight font-semibold wrap-break-word">
              {breakAfterSlash(name)}
            </p>
            <p className="mt-1 text-xs font-normal text-muted-foreground">
              {team.city}, {countyName}
            </p>
          </div>
        </div>
        {children}
        <Link
          to="/teams/$teamId/tables"
          params={{ teamId: team.teamId }}
          search={{ women: Boolean(team.women) }}
          className="block border-t px-3 py-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          Visa laget
        </Link>
      </MarkerPopup>
    </MapMarker>
  )
}
