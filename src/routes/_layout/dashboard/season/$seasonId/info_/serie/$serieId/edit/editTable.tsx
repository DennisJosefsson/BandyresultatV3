import { Link, createFileRoute, useLoaderData } from '@tanstack/react-router'
import { getSeriesTableDataForEdit } from '@/routes/_layout/dashboard/-functions/SerieFunctions/getSeriesTableDataForEdit'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import EditStaticTableForm from '@/routes/_layout/dashboard/-components/Forms/TableForms/EditStaticTableForm'
import { Button } from '@/components/base/ui/button'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/editTable',
)({
  loader: async ({ params: { serieId } }) => {
    const data = await getSeriesTableDataForEdit({
      data: { serieId },
    })
    if (!data) throw new Error('Missing data')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()
  const hasTeams = useLoaderData({
    from: '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
    select: (s) => s.teamsInSerie.length > 0,
  })

  if (data.status !== 200) {
    return (
      <SerieSection title="Tabell">
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">
            {hasTeams
              ? 'Serien har ingen sparad tabell. Det behövs bara när matcherna saknas, annars räknas tabellen fram från dem.'
              : 'Serien har inga lag än. Lägg till dem innan du lägger till en tabell.'}
          </p>
          <Button
            variant="outline"
            render={
              <Link
                from={Route.fullPath}
                to={hasTeams ? '../addTable' : '../teamseries'}
                search={(prev) => prev}
              >
                {hasTeams ? 'Lägg till tabell' : 'Lägg till lag'}
              </Link>
            }
            nativeButton={false}
          />
        </div>
      </SerieSection>
    )
  }

  return (
    <SerieSection title="Ändra tabell" formId="editStaticTableForm">
      <EditStaticTableForm />
    </SerieSection>
  )
}
