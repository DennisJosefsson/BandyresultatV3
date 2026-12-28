import { createFileRoute } from '@tanstack/react-router'
import EditSerie from '@/routes/_layout/dashboard/-components/Forms/SerieForms/EditSerie'
import EditCupSerie from '@/routes/_layout/dashboard/-components/Forms/SerieForms/EditCupSerie'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const form = Route.useSearch({ select: (s) => s.form })

  return form === 'cup' ? <EditCupSerie /> : <EditSerie />
}
