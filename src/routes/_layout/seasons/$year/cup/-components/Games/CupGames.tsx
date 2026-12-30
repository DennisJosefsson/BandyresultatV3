import type { Game } from '@/lib/types/game'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { PlayedAndUpcoming } from '@/components/Common/Games/PlayedAndUpcoming'
import { GamesByDate } from '@/components/Common/Games/GameCards'

type CupGame = Omit<Game, 'season'> & {
  serie: { serieId: number; serieName: string }
}

type CupGamesProps = {
  competitionName: string
  played: Array<CupGame>
  unplayed: Array<CupGame>
}

const toItem = (game: CupGame) => toGameListItem({ ...game, serieName: game.serie.serieName })

const CupGames = ({ competitionName, played, unplayed }: CupGamesProps) => {
  return (
    <div className="@container/records">
      <RecordPage title={`Matcher ${competitionName}`}>
        {played.length + unplayed.length === 0 ? (
          <p className="text-sm">Inga matcher än denna säsong.</p>
        ) : (
          <PlayedAndUpcoming played={played} upcoming={unplayed}>
            {(list, wide) => <GamesByDate games={list.map(toItem)} wide={wide} />}
          </PlayedAndUpcoming>
        )}
      </RecordPage>
    </div>
  )
}

export default CupGames
