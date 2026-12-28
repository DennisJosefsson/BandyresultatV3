import { createFileRoute } from '@tanstack/react-router'
import { generateSchedule } from '@/routes/_layout/dashboard/-functions/GameFunctions/generateSchedule'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import GenerateSchedule from '@/routes/_layout/dashboard/-components/Games/GenerateSchedule'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/generateschedule',
)({
  loader: async ({ params: { serieId } }) => {
    const games = await generateSchedule({ data: { serieId } })
    if (!games) throw new Error('Missing games')
    return games
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SerieSection title="Generera spelschema">
      <GenerateSchedule />
    </SerieSection>
  )
}
