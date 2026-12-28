import { Button } from '@/components/base/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/base/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/base/ui/input-group'
import { getToday } from '@/lib/utils/getToday'
import { getRouteApi } from '@tanstack/react-router'
import { useInledDateEditForm } from '../../../-hooks/games/useInlineDateEditForm'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/date/$gameId',
)

const EditGameDateForm = () => {
  const game = route.useLoaderData()

  const navigate = route.useNavigate()

  const close = () => {
    navigate({
      to: '/dashboard/season/$seasonId/info/serie/$serieId/edit/games',
      search: (prev) => ({ ...prev }),
    })
  }

  const form = useInledDateEditForm({ game, onSaved: close })

  const buttonClick = () => {
    form.setFieldValue('date', getToday())
    form.validateField('date', 'change')
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">
            Byt datum
          </h3>
          <h4 className="text-sm text-muted-foreground">
            {game.home.name} - {game.away.name}
          </h4>
        </div>
        <div>
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={close}
            >
              Avbryt
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Återställ
            </Button>
            <Button
              type="submit"
              form="edit-game"
            >
              Spara
            </Button>
          </Field>
        </div>
      </div>
      <div>
        <form
          id="edit-game"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-5 sm:grid-cols-2">
              <form.Field
                name="date"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Datum
                      </FieldLabel>
                      <InputGroup>
                        <InputGroupInput
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(
                              e.target.value,
                            )
                          }
                          placeholder="T.ex. 2025-12-26"
                          aria-invalid={isInvalid}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            variant="secondary"
                            onClick={buttonClick}
                          >
                            Idag
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                        />
                      )}
                    </Field>
                  )
                }}
              />
            </div>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}

export default EditGameDateForm
