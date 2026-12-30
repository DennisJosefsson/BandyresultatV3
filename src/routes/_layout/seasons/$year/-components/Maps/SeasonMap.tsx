import { Link } from '@tanstack/react-router'
import type { Team } from '@/lib/types/team'
import type { County } from '@/lib/types/county'
import { breakAfterSlash } from '@/lib/utils/breakAfterSlash'
import TeamLogo from '@/components/Common/TeamLogo'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { TeamMarker } from '@/components/Common/Map/TeamMarker'
import { mapFrame } from '@/components/Common/Map/mapStyles'
import { fitOptions, getBounds } from '@/components/Common/Map/getBounds'
import { Map, MapControls } from '@/components/base/ui/map'

type SeasonMapProps = {
  title: string
  teams: Array<{ team: Team; county: County }>
}

/** The teams of a serie or the playoffs, on a map and in a list. */
const SeasonMap = ({ title, teams }: SeasonMapProps) => {
  const sorted = teams.toSorted((a, b) =>
    a.team.teamname.name.localeCompare(b.team.teamname.name, 'sv'),
  )

  return (
    <div className="@container/records">
      <RecordPage title={title}>
        <div className="grid grid-cols-1 items-start gap-6 @3xl/records:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className={mapFrame}>
            {/* The map only reads its bounds at the start. */}
            <Map
              key={sorted.map(({ team }) => team.teamId).join()}
              bounds={getBounds(teams.map(({ team }) => team))}
              fitBoundsOptions={fitOptions}
              fadeDuration={0}
            >
              {teams.map(({ team, county }) => (
                <TeamMarker key={team.teamId} team={team} countyName={county.name} />
              ))}
              <MapControls position="top-right" />
            </Map>
          </div>
          {sorted.length === 0 ? (
            <p className="text-sm font-normal">Inga lag är klara än.</p>
          ) : (
            <ul className="divide-y border bg-card">
              {sorted.map(({ team }) => (
                <li key={team.teamId}>
                  <Link
                    to="/teams/$teamId/tables"
                    params={{ teamId: team.teamId }}
                    search={{ women: Boolean(team.women) }}
                    className="flex items-center gap-3 px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <TeamLogo
                      className="size-5 shrink-0 object-scale-down"
                      size={32}
                      logoId={team.teamname.logo?.logoId}
                      hasDark={team.teamname.logo?.hasDark}
                    />
                    <span className="min-w-0 flex-1 font-semibold wrap-break-word">
                      {breakAfterSlash(team.teamname.name)}
                    </span>
                    <span className="text-right font-normal text-muted-foreground">
                      {team.city}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </RecordPage>
    </div>
  )
}

export default SeasonMap
