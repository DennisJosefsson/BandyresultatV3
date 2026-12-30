import type { SearchResult } from '@/lib/types/search'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { GameCards } from '@/components/Common/Games/GameCards'

type ResultComponentProps = {
  gameArray: Array<SearchResult>
}

const ResultComponent = ({ gameArray }: ResultComponentProps) => {
  return (
    <div className="@container/records mt-2">
      <GameCards
        games={gameArray.map((game) =>
          toGameListItem({ ...game, serieName: game.serie.serieName }),
        )}
      />
    </div>
  )
}

export default ResultComponent
