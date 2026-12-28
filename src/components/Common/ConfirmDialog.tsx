import type { ReactNode, RefObject } from 'react'
import { useId } from 'react'
import { Button } from '../base/ui/button'

type ConfirmDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>
  /** A short question. Put details in `description`. */
  confirmTitle: string
  description?: ReactNode
  confirmButtonText?: string
  closeButtonText?: string
  onClose: () => void
  confirmFunction: () => void
}

const ConfirmDialog = ({
  dialogRef,
  onClose,
  confirmFunction,
  confirmTitle,
  description,
  confirmButtonText = 'Ja, ta bort',
  closeButtonText = 'Nej, stäng',
}: ConfirmDialogProps) => {
  const titleId = useId()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-sm border bg-card p-5 text-card-foreground shadow-lg backdrop:bg-black/50"
      onClose={onClose}
    >
      <h2 id={titleId} className="text-base font-semibold text-balance">
        {confirmTitle}
      </h2>
      {description ? <div className="mt-2 text-sm text-muted-foreground">{description}</div> : null}
      <div className="mt-6 flex flex-row justify-end gap-2">
        <Button variant="outline" onClick={() => dialogRef.current?.close()} autoFocus>
          {closeButtonText}
        </Button>
        <Button variant="destructive" onClick={confirmFunction}>
          {confirmButtonText}
        </Button>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
