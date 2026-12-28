import { useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import ConfirmDialog from '@/components/Common/ConfirmDialog'
import { Button } from '@/components/base/ui/button'
import { useNewSeasonMutation } from '../-hooks/season/useNewSeasonMutation'
import FormPage, { backLinkClass } from '../-components/Forms/FormPage'

export const Route = createFileRoute('/_layout/dashboard/newseason/')({
  component: RouteComponent,
})

function RouteComponent() {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const mutation = useNewSeasonMutation(dialogRef)

  return (
    <FormPage
      title="Ny säsong"
      back={
        <Route.Link
          to="/dashboard/seasons"
          search={(prev) => ({ women: prev.women })}
          className={backLinkClass}
        >
          Säsonger
        </Route.Link>
      }
    >
      <ConfirmDialog
        dialogRef={dialogRef}
        confirmFunction={() => mutation.mutate({})}
        confirmTitle="Generera ny säsong?"
        confirmButtonText="Ja, generera"
        closeButtonText="Nej, stäng"
        onClose={() => {}}
      />
      <div className="flex flex-col items-start gap-4 text-sm">
        <p>Skapar nästa säsong. Det behövs bara en gång per år.</p>
        <Button onClick={() => dialogRef.current?.showModal()}>Generera ny säsong</Button>
      </div>
    </FormPage>
  )
}
