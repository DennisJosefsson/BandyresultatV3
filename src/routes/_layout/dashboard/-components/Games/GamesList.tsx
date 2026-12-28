import { useStore } from '@tanstack/react-form'
import { Button } from '@/components/base/ui/button'
import type { UnplayedGame } from '../../-functions/GameFunctions/resultRows'
import GameResultRow, { gameRowGrid } from './GameResultRow'
import { useInlineEditGameArrayForm } from '../../-hooks/games/useInlineEditGameArrayForm'
import { getChangedRows, toResultRow } from '../../-functions/GameFunctions/resultRows'

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('sv-SE', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(date))

/** Expects games sorted by date. The form refers to them by their place in the array. */
const GamesList = ({ games }: { games: Array<UnplayedGame> }) => {
  const form = useInlineEditGameArrayForm(games)
  const initialRows = games.map(toResultRow)
  const changed = useStore(
    form.store,
    (state) => getChangedRows(state.values.gameArray, initialRows).length,
  )
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)

  return (
    <form
      className="bg-card text-sm ring-1 ring-foreground/10"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <div
        aria-hidden="true"
        className={`${gameRowGrid} hidden py-2 text-xs text-muted-foreground md:grid`}
      >
        <span>Match</span>
        <span>Resultat</span>
        <span>Halvtid</span>
        <span>Övrigt</span>
      </div>
      {games.map((game, index) => (
        <div key={game.gameId}>
          {game.date !== games[index - 1]?.date ? (
            <h2 className="border-t bg-muted px-4 py-1.5 font-semibold first-letter:uppercase">
              {formatDate(game.date)}
            </h2>
          ) : null}
          <GameResultRow form={form} game={game} index={index} />
        </div>
      ))}
      <div className="sticky bottom-0 z-10 flex flex-row items-center justify-between gap-4 border-t bg-card px-4 py-3">
        <span className="text-muted-foreground tabular-nums">
          {changed} av {games.length} matcher ifyllda
        </span>
        <Button type="submit" size="lg" disabled={changed === 0 || isSubmitting}>
          {changed === 0 ? 'Spara resultat' : `Spara ${changed} resultat`}
        </Button>
      </div>
    </form>
  )
}

export default GamesList
