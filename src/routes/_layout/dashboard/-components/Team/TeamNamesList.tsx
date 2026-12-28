import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/base/ui/table'
import { Card } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import ListSearch from '../Lists/ListSearch'
import ListLogo from '../Lists/ListLogo'
import { matchesSearch } from '../../-functions/matchesSearch'

const route = getRouteApi('/_layout/dashboard/teamnames/')

const TeamNamesList = () => {
  const { teamNames, logoId: nextLogoId } = route.useLoaderData()
  const [filter, setFilter] = useState('')

  const names = teamNames.teamName
  const shownNames = names.filter(({ name, casualName, shortName }) =>
    matchesSearch(filter, [name, casualName, shortName]),
  )

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Lagnamn</h1>
        <div className="flex flex-row gap-2">
          <Button
            variant="outline"
            render={
              <route.Link to="/dashboard/teamnames/logos/add" search={(prev) => prev}>
                Lägg till logotyp
              </route.Link>
            }
            nativeButton={false}
          />
          <Button
            render={
              <route.Link to="/dashboard/teamnames/add" search={(prev) => prev}>
                Lägg till lagnamn
              </route.Link>
            }
            nativeButton={false}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Nästa lediga logo-id: <span className="text-foreground tabular-nums">{nextLogoId}</span>
      </p>
      <ListSearch
        value={filter}
        onChange={setFilter}
        label="Sök lagnamn"
        placeholder="Sök på namn eller förkortning"
        shown={shownNames.length}
        total={names.length}
      />
      <Card className="py-0">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 sm:px-4">Namn</TableHead>
              <TableHead className="hidden sm:table-cell">Förkortning</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Id</TableHead>
              <TableHead className="hidden pl-8 sm:table-cell sm:pl-8">Logo-id</TableHead>
              <TableHead className="px-4 sm:px-4">
                <span className="sr-only">Åtgärder</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shownNames.map(({ teamnameId, name, casualName, shortName, logoId, logo }) => (
              <TableRow key={teamnameId}>
                <TableCell className="px-4 whitespace-normal sm:px-4">
                  <div className="flex flex-row items-center gap-3">
                    <ListLogo logoId={logoId} hasDark={logo?.hasDark} />
                    <div>
                      <div className="font-medium">{casualName}</div>
                      <div className="text-xs text-muted-foreground">{name}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{shortName}</TableCell>
                <TableCell className="hidden text-right text-muted-foreground tabular-nums sm:table-cell">
                  {teamnameId}
                </TableCell>
                <TableCell className="hidden pl-8 tabular-nums sm:table-cell sm:pl-8">
                  {logo ? (
                    <route.Link
                      to="/dashboard/teamnames/logos/$teamlogoId/edit"
                      params={{ teamlogoId: logo.teamlogoId }}
                      search={(prev) => prev}
                      aria-label={`Ändra logotyp ${logo.logoId}`}
                      className="underline underline-offset-4"
                    >
                      {logo.logoId}
                    </route.Link>
                  ) : (
                    <span className="text-muted-foreground">Saknas</span>
                  )}
                </TableCell>
                <TableCell className="px-4 sm:px-4">
                  <div className="flex flex-row justify-end gap-2">
                    <Button
                      variant="outline"
                      aria-label={`Lägg till lag med namnet ${name}`}
                      render={
                        <route.Link
                          to="/dashboard/teams/add/$teamnameId"
                          params={{ teamnameId }}
                          search={(prev) => prev}
                        >
                          Nytt lag
                        </route.Link>
                      }
                      nativeButton={false}
                    />
                    <Button
                      variant="outline"
                      aria-label={`Ändra ${name}`}
                      render={
                        <route.Link
                          to="/dashboard/teamnames/$teamnameId"
                          params={{ teamnameId }}
                          search={(prev) => prev}
                        >
                          Ändra
                        </route.Link>
                      }
                      nativeButton={false}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {shownNames.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                  Inget lagnamn matchar sökningen.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

export default TeamNamesList
