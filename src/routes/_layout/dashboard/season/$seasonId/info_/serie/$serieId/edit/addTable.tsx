import { Link, createFileRoute } from '@tanstack/react-router'
import { getSeriesTableData } from '@/routes/_layout/dashboard/-functions/SerieFunctions/getSeriesTableData'
import SerieSection from '@/routes/_layout/dashboard/-components/Serie/SerieSection'
import AddStaticTableForm from '@/routes/_layout/dashboard/-components/Forms/TableForms/AddStaticTableForm'
import { Button } from '@/components/base/ui/button'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/addTable',
)({
  loader: async ({ params: { serieId } }) => {
    const data = await getSeriesTableData({
      data: { serieId },
    })
    if (!data) throw new Error('Missing data')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  if (data.status !== 200) {
    return (
      <SerieSection title="Lägg till tabell">
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">{data.message}</p>
          <Button
            variant="outline"
            render={
              <Link from={Route.fullPath} to="../editTable" search={(prev) => prev}>
                Till tabellen
              </Link>
            }
            nativeButton={false}
          />
        </div>
      </SerieSection>
    )
  }

  return (
    <SerieSection title="Lägg till tabell" formId="staticTableForm">
      <AddStaticTableForm />
    </SerieSection>
  )
}
