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
  const games = Route.useLoaderData({ select: (s) => s.games })

  if (games.length === 0) {
    return (
      <SerieSection title="Generera spelschema">
        <p className="text-sm text-muted-foreground">
          Inga matcher att generera. Antingen finns alla redan, eller så saknar serien lag.
        </p>
      </SerieSection>
    )
  }

  return (
    <SerieSection title="Generera spelschema" formId="generatedScheduleForm">
      <GenerateSchedule />
    </SerieSection>
  )
}
