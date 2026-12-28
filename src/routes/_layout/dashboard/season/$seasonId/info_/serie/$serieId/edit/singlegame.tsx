import { createFileRoute } from '@tanstack/react-router'
import { getSerieDataForSingleGame } from '@/routes/_layout/dashboard/-functions/GameFunctions/getSerieDataForSingleGame'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import AddSingleGameForm from '@/routes/_layout/dashboard/-components/Forms/GameForms/AddSingleGameForm'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/singlegame',
)({
  loader: async ({ params: { serieId } }) => {
    const data = await getSerieDataForSingleGame({ data: { serieId } })
    if (!data) throw new Error('Missing data')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SerieSection title="Lägg till en match" formId="singlenewgameform">
      <AddSingleGameForm />
    </SerieSection>
  )
}
