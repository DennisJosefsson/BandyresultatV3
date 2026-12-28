import { Button } from '@/components/base/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/base/ui/card'
import { Input } from '@/components/base/ui/input'
import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'
import { addTeamToSerieMutation } from '../../../-hooks/series/addTeamToSerieMutation'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
)

const AddTeamToSerie = () => {
  const serieId = route.useParams({
    select: (s) => s.serieId,
  })
  const teams = route.useLoaderData({
    select: (s) => s.teamsInCompetition,
  })
  const teamInSerie = route
    .useLoaderData({ select: (s) => s.teamsInSerie })
    .map((team) => team.teamId)
  const mutation = addTeamToSerieMutation()
  const [teamFilter, setTeamFilter] = useState('')

  const onClickTeamButton = (teamId: number) => {
    mutation.mutate({ data: { serieId, teamId } })
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-semibold">Lägg till lag</CardTitle>
        </div>
        <div className="flex items-start justify-between">
          <div className="flex items-center justify-end gap-2">
            <Input
              type="text"
              placeholder="Filter"
              value={teamFilter}
              name="teamFilter"
              onChange={(event) =>
                setTeamFilter(event.target.value)
              }
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-row flex-wrap gap-2">
        {teams
          .filter((team) =>
            team.team.casualName
              .toLowerCase()
              .includes(teamFilter.toLowerCase()),
          )
          .filter(
            (team) => !teamInSerie.includes(team.teamId),
          )
          .map((team) => {
            return (
              <Button
                key={team.teamId.toString()}
                size="sm"
                variant="outline"
                onClick={() =>
                  onClickTeamButton(team.teamId)
                }
              >
                {team.team.casualName}
              </Button>
            )
          })}
      </CardContent>
    </Card>
  )
}

export default AddTeamToSerie
