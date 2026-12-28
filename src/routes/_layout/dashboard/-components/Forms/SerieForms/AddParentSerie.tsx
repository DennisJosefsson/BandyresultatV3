import { useRef, useState } from 'react'
import { Trash2Icon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import { useDeleteParentSerieMutation } from '../../../-hooks/series/useDeleteParentSerieMutation'
import { useNewParentSerieMutation } from '../../../-hooks/series/addParentSerieMutation'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit')

const AddParentSerie = () => {
  const serieId = route.useParams({
    select: (s) => s.serieId,
  })
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [parentChildId, setParentChildId] = useState<number | null>(null)
  const [parentName, setParentName] = useState<string | null>(null)
  const deleteMutation = useDeleteParentSerieMutation(dialogRef)
  const addMutation = useNewParentSerieMutation()
  const series = route.useLoaderData({
    select: (s) => s.series,
  })
  const competitions = route.useLoaderData({
    select: (s) => s.competitions,
  })
  const parentSeries = route.useLoaderData({
    select: (s) => s.parentSeries,
  })

  const parentSerieIdArray = parentSeries.map((s) => s.parentId)

  const seriesArray = series.filter((serie) => !parentSerieIdArray.includes(serie.value))

  const openDialog = (id: number) => {
    setParentChildId(id)
    dialogRef.current?.showModal()
  }

  const deleteParentChildFunction = () => {
    if (!parentChildId) return
    deleteMutation.mutate({ data: { id: parentChildId } })
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <ConfirmDialog
        dialogRef={dialogRef}
        confirmTitle={`Ta bort ${parentName} som föräldraserie?`}
        onClose={() => setParentName(null)}
        confirmFunction={deleteParentChildFunction}
        confirmButtonText="Ja, ta bort"
        closeButtonText="Nej, stäng"
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Föräldraserier</CardTitle>
        </CardHeader>
        <CardContent>
          {parentSeries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Inga. Serien bygger inte på matcher från en annan serie.
            </p>
          ) : (
            <ul className="divide-y border-t text-sm">
              {parentSeries.map((ser) => (
                <li key={ser.id} className="flex flex-row items-center justify-between gap-2 py-1">
                  <span>{ser.parent.serieName}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Ta bort ${ser.parent.serieName} som föräldraserie`}
                    title="Ta bort som föräldraserie"
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => {
                      setParentName(ser.parent.serieName)
                      openDialog(ser.id)
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Lägg till föräldraserie</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {competitions.map((competition) => {
            // Series in different competitions often have the same name.
            const competitionSeries = seriesArray.filter(
              (ser) => ser.competitionId === competition.competitionId,
            )
            if (competitionSeries.length === 0) return null

            return (
              <section key={competition.competitionId}>
                <h3 className="mb-2 text-sm text-muted-foreground">
                  {competition.competitionName}
                </h3>
                <div className="flex flex-row flex-wrap gap-2">
                  {competitionSeries.map((ser) => (
                    <Button
                      key={ser.value}
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        addMutation.mutate({
                          data: { parentId: ser.value, childId: serieId },
                        })
                      }
                    >
                      {ser.label}
                    </Button>
                  ))}
                </div>
              </section>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

export default AddParentSerie
