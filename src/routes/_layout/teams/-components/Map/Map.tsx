import { useRef, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import type { MapRef } from '@/components/base/ui/map'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { TeamMarker } from '@/components/Common/Map/TeamMarker'
import { mapFrame } from '@/components/Common/Map/mapStyles'
import { fitOptions, getBounds } from '@/components/Common/Map/getBounds'
import { Map as MapCn, MapControls } from '@/components/base/ui/map'
import { Checkbox } from '@/components/base/ui/checkbox'
import CountyList from './CountyList'
import SelectedTeams from '../SelectedTeams'
import { useSelectedTeams } from '../../-hooks/useSelectedTeams'

const route = getRouteApi('/_layout/teams/map')

const Map = () => {
  const mapRef = useRef<MapRef>(null)
  const [chosen, setChosen] = useState<Array<string>>([])
  const { selectedTeams, toggleTeam } = useSelectedTeams()
  const data = route.useLoaderData()

  const teamsIn = (counties: Array<string>) =>
    data
      .filter(({ county }) => counties.length === 0 || counties.includes(county))
      .flatMap(({ teams }) => teams)

  // Men's and women's teams are not in the same counties.
  const available = chosen.filter((county) => data.some((item) => item.county === county))

  const chooseCounties = (counties: Array<string>) => {
    setChosen(counties)
    mapRef.current?.fitBounds(getBounds(teamsIn(counties)), { ...fitOptions, duration: 500 })
  }

  return (
    <div className="@container/records mt-2">
      <RecordPage title="Karta">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 items-start gap-6 @3xl/records:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className={mapFrame}>
              <MapCn
                ref={mapRef}
                bounds={getBounds(teamsIn([]))}
                fitBoundsOptions={fitOptions}
                fadeDuration={0}
              >
                {teamsIn(available).map((team) => (
                  <TeamMarker
                    key={team.teamId}
                    team={team}
                    countyName={team.county.name}
                    isSelected={selectedTeams.includes(team.teamId)}
                  >
                    <label className="flex cursor-pointer items-center justify-between gap-3 border-t px-3 py-2.5 text-sm font-medium hover:bg-muted">
                      Välj för jämförelse
                      <Checkbox
                        checked={selectedTeams.includes(team.teamId)}
                        onCheckedChange={() => toggleTeam(team.teamId)}
                        className="size-5 border-muted-foreground"
                      />
                    </label>
                  </TeamMarker>
                ))}
                <MapControls position="top-right" />
              </MapCn>
            </div>
            <CountyList
              counties={data
                .map(({ county, teams }) => ({ county, count: teams.length }))
                .toSorted((a, b) => a.county.localeCompare(b.county, 'sv'))}
              chosen={available}
              onChange={chooseCounties}
            />
          </div>
          <SelectedTeams teams={teamsIn([])} />
        </div>
      </RecordPage>
    </div>
  )
}

export default Map
