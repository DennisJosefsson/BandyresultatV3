import { useState } from 'react'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import type { BulkGameFileParser } from '@/lib/types/game'
import FileInput from '@/routes/_layout/dashboard/-components/Utils/BulkGameFileInput'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import BulkGames from '@/routes/_layout/dashboard/-components/Games/BulkGames'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/addGames',
)({
  component: RouteComponent,
})

type DataError =
  | {
      error: true
      message: string
    }
  | { error: false }

function RouteComponent() {
  const [gameData, setGameData] = useState<BulkGameFileParser | null>(null)
  const [dataError, setDataError] = useState<DataError>({
    error: false,
  })

  const teamsInSerie = useLoaderData({
    from: '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
    select: (s) => s.teamsInSerie,
  }).map((t) => t.teamId)

  return (
    <SerieSection title="Lägg till flera matcher"
      formId={gameData ? 'bulkGameForm' : undefined}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-row justify-center">
          <FileInput
            setGameData={setGameData}
            setDataError={setDataError}
            teamsInSerie={teamsInSerie}
          />
        </div>
        <div>
          {gameData ? (
            <BulkGames gameData={gameData} />
          ) : (
            <div className="flex flex-row justify-center">
              {dataError.error ? (
                <span>{dataError.message}</span>
              ) : (
                <span className="text-sm">Väntar på data...</span>
              )}
            </div>
          )}
        </div>
      </div>
    </SerieSection>
  )
}
