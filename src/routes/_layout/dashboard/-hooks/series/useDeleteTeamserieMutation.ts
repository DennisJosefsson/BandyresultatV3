import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import type { RefObject } from 'react'
import { toast } from 'sonner'
import { removeTeamFromSerie } from '../../-functions/SerieFunctions/removeTeamFromSerie'

type Data = { status: 200; message: string } | undefined

export const useDeleteTeamserieMutation = (
  dialogRef: RefObject<HTMLDialogElement | null>,
) => {
  const mutation = useMutation({
    mutationFn: removeTeamFromSerie,
    onSuccess: (data) => onSuccessDeleteMutation(data),
    onError: (error) => onErrorFunction(error),
  })
  const router = useRouter()

  const onSuccessDeleteMutation = (data: Data) => {
    if (!data) {
      toast.error('Något gick fel.')
    } else {
      toast.success(data.message)
    }
    router.invalidate({
      filter: (route) =>
        route.routeId ===
        '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
    })
    dialogRef.current?.close()
  }

  const onErrorFunction = (error: unknown) => {
    if (error instanceof Error) {
      toast.error(error.message)
    } else {
      toast.error('Något gick fel.')
    }
    dialogRef.current?.close()
  }

  return mutation
}
