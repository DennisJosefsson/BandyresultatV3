import {
  revalidateLogic,
  useForm,
} from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  getChangedRows,
  getRowErrors,
  toResultRow,
} from '../../-functions/GameFunctions/resultRows'
import type { UnplayedGame } from '../../-functions/GameFunctions/resultRows'
import { updateGameArrayResult } from '../../-functions/GameFunctions/updateGameArrayResult'

type Data = Awaited<
  ReturnType<typeof updateGameArrayResult>
>

/**
 * Results for several games. Only the rows that have been changed are checked
 * and sent, so the others can be left empty.
 */
export const useInlineEditGameArrayForm = (
  games: Array<UnplayedGame>,
) => {
  const router = useRouter()
  const mutation = useMutation({
    mutationFn: updateGameArrayResult,
    onSuccess: (data) => onSuccessSubmit(data),
    onError: (error) => onErrorFunction(error),
  })

  const defaultValues = { gameArray: games.map(toResultRow) }

  const form = useForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: ({ value }) => {
        const fields = getRowErrors(
          value.gameArray,
          defaultValues.gameArray,
        )
        return Object.keys(fields).length > 0
          ? { fields }
          : undefined
      },
    },
    onSubmit: ({ value }) =>
      mutation.mutateAsync({
        data: {
          gameArray: getChangedRows(
            value.gameArray,
            defaultValues.gameArray,
          ).map(({ row }) => row),
        },
      }),
  })

  const onSuccessSubmit = (data: Data) => {
    // The dashboard route has the number of games in the menu.
    router.invalidate({
      filter: (route) =>
        route.routeId ===
          '/_layout/dashboard/games/$today' ||
        route.routeId === '/_layout/dashboard',
    })
    if (!data) {
      toast.success('Okänt fel.')
    } else {
      toast.success(data.message)
    }
  }

  const onErrorFunction = (error: unknown) => {
    if (error instanceof Error) {
      toast.error(error.message)
    } else {
      toast.error('Något gick fel.')
    }
  }

  return form
}
