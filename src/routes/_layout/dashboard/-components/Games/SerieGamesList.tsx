import { useRef, useState } from 'react'
import type { Game } from '@/lib/types/game'
import { Datum } from '@/components/Common/Date'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import SerieGamesListItem from './SerieGamesListItem'
import { useDeleteGameMutation } from '../../-hooks/games/useDeleteGameMutation'

type SerieGame = Omit<Game, 'season'>

type SerieGamesListProps = {
  games: Array<SerieGame> | undefined
  title: string
}

const SerieGamesList = ({ games = [], title }: SerieGamesListProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<SerieGame | null>(null)
  const mutation = useDeleteGameMutation(dialogRef)

  return (
    <Card>
      <ConfirmDialog
        dialogRef={dialogRef}
        onClose={() => setSelected(null)}
        confirmFunction={() => {
          if (!selected) return
          mutation.mutate({ data: { gameId: selected.gameId } })
        }}
        confirmButtonText="Ja, ta bort"
        closeButtonText="Nej, stäng"
        confirmTitle="Ta bort matchen?"
        description={
          selected ? (
            <>
              <div className="font-medium text-foreground">
                {selected.home.casualName} – {selected.away.casualName}
              </div>
              <Datum>{selected.date}</Datum>
            </>
          ) : null
        }
      />
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          {title}{' '}
          <span className="text-sm font-normal text-muted-foreground tabular-nums">
            {games.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {games.length === 0 ? (
          <p className="text-sm text-muted-foreground">Inga matcher.</p>
        ) : (
          <ul className="divide-y border-t text-sm">
            {games.map((game) => (
              <SerieGamesListItem
                key={game.gameId}
                game={game}
                onDelete={() => {
                  setSelected(game)
                  dialogRef.current?.showModal()
                }}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default SerieGamesList
