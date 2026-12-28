import { EllipsisIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import type { Game } from '@/lib/types/game'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/base/ui/dropdown-menu'
import { Button } from '@/components/base/ui/button'

type SerieGamesListItemProps = {
  game: Omit<Game, 'season'>
  onDelete: () => void
}

const route = getRouteApi('/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/games')

const SerieGamesListItem = ({ game, onDelete }: SerieGamesListItemProps) => {
  const { seasonId, serieId } = route.useParams()
  const params = { seasonId, serieId, gameId: game.gameId }
  const matchup = `${game.home.casualName} – ${game.away.casualName}`

  return (
    <li className="flex flex-row items-center justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <div>{matchup}</div>
        <div className="text-xs text-muted-foreground tabular-nums">{game.date}</div>
      </div>
      <div className="flex shrink-0 flex-row items-center gap-2">
        {game.result ? (
          <div className="text-right tabular-nums">
            <div>
              <span className="font-semibold">{game.result}</span>
              {game.halftimeResult ? ` (${game.halftimeResult})` : null}
            </div>
            {game.otResult ? (
              <div className="text-xs text-muted-foreground">Efter övertid {game.otResult}</div>
            ) : null}
          </div>
        ) : null}
        <Button
          variant="outline"
          aria-label={`Ändra ${matchup}`}
          render={
            <route.Link
              to="/dashboard/season/$seasonId/info/serie/$serieId/edit/$gameId"
              params={params}
              search={(prev) => prev}
            >
              Ändra
            </route.Link>
          }
          nativeButton={false}
        />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label={`Fler val för ${matchup}`}>
                <EllipsisIcon />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem
              render={
                <route.Link
                  to="/dashboard/season/$seasonId/info/serie/$serieId/edit/date/$gameId"
                  params={params}
                  search={(prev) => prev}
                >
                  Byt datum
                </route.Link>
              }
            />
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              Ta bort
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  )
}

export default SerieGamesListItem
