import { createFileRoute } from '@tanstack/react-router'
import { generateSchedule } from '@/routes/_layout/dashboard/-functions/GameFunctions/generateSchedule'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import BulkResults from '@/routes/_layout/dashboard/-components/Games/BulkResults'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/addResults',
)({
  loader: async ({ params: { serieId } }) => {
    const data = await generateSchedule({
      data: { serieId },
    })
    if (!data) {
      throw new Error('Missing data in loader')
    }

    return data.games
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SerieSection title="Lägg till resultat">
      <BulkResults />
    </SerieSection>
  )
}
