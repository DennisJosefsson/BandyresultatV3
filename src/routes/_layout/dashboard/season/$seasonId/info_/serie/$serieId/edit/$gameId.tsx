import { createFileRoute } from '@tanstack/react-router'
import { getSingleGame } from '@/routes/_layout/dashboard/-functions/GameFunctions/getSingleGame'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import EditGameForm from '@/routes/_layout/dashboard/-components/Forms/GameForms/EditGameForm'
import { zd } from '@/lib/utils/zod'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/$gameId',
)({
  params: {
    parse: ({ gameId }) => ({ gameId: zd.coerce.number().parse(gameId) }),
    stringify: ({ gameId }) => ({ gameId: `${gameId}` }),
  },
  loader: async ({ params: { gameId } }) => {
    const game = await getSingleGame({ data: { gameId } })

    if (!game) throw new Error('Missing data')

    return game
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SerieSection>
      <EditGameForm />
    </SerieSection>
  )
}
