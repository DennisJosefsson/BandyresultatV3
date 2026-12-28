import { Button } from '@/components/base/ui/button'
import { Checkbox } from '@/components/base/ui/checkbox'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '@/components/base/ui/field'
import { Input } from '@/components/base/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/base/ui/input-group'
import { getToday } from '@/lib/utils/getToday'
import { getRouteApi } from '@tanstack/react-router'
import { useEditGameForm } from '../../../-hooks/games/useEditGameForm'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/$gameId',
)

const EditGameForm = () => {
  const game = route.useLoaderData()

  const navigate = route.useNavigate()

  const form = useEditGameForm()

  const close = () => {
    navigate({
      to: '/dashboard/season/$seasonId/info/serie/$serieId/edit/games',
      search: (prev) => ({ ...prev }),
    })
  }

  const buttonClick = () => {
    form.setFieldValue('date', getToday())
    form.validateField('date', 'change')
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">
            Ändra resultat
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
                name="result"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Slutresultat
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(e.target.value)
                        }
                        aria-invalid={isInvalid}
                        placeholder="T.ex. 5-3"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                        />
                      )}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="halftimeResult"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Halvtidsresultat
                      </FieldLabel>

                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(e.target.value)
                        }
                        placeholder="T.ex. 2-3"
                        aria-invalid={isInvalid}
                      />

                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                        />
                      )}
                    </Field>
                  )
                }}
              />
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
              <form.Field
                name="otResult"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Resultat efter SD/Straffar
                      </FieldLabel>

                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(e.target.value)
                        }
                        placeholder="T.ex. 2-3"
                        aria-invalid={isInvalid}
                      />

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
            <div className="grid grid-cols-1 items-center gap-x-6 gap-y-3 sm:grid-cols-3">
              <div>
                <form.Field
                  name="extraTime"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched &&
                      !field.state.meta.isValid
                    return (
                      <FieldSet>
                        <FieldGroup data-slot="checkbox-group">
                          <Field
                            orientation="horizontal"
                            data-invalid={isInvalid}
                          >
                            <Checkbox
                              id="extraTime"
                              name={field.name}
                              checked={field.state.value}
                              onCheckedChange={(checked) =>
                                field.handleChange(
                                  checked === true,
                                )
                              }
                            />
                            <FieldLabel
                              htmlFor="extraTime"
                              className="font-normal"
                            >
                              Övertid
                            </FieldLabel>
                          </Field>
                        </FieldGroup>
                        {isInvalid && (
                          <FieldError
                            errors={field.state.meta.errors}
                          />
                        )}
                      </FieldSet>
                    )
                  }}
                />
              </div>
              <div>
                <form.Field
                  name="penalties"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched &&
                      !field.state.meta.isValid
                    return (
                      <FieldSet>
                        <FieldGroup data-slot="checkbox-group">
                          <Field
                            orientation="horizontal"
                            data-invalid={isInvalid}
                          >
                            <Checkbox
                              id="penalties"
                              name={field.name}
                              checked={field.state.value}
                              onCheckedChange={(checked) =>
                                field.handleChange(
                                  checked === true,
                                )
                              }
                            />
                            <FieldLabel
                              htmlFor="penalties"
                              className="font-normal"
                            >
                              Straffar
                            </FieldLabel>
                          </Field>
                        </FieldGroup>
                        {isInvalid && (
                          <FieldError
                            errors={field.state.meta.errors}
                          />
                        )}
                      </FieldSet>
                    )
                  }}
                />
              </div>
              <div>
                <form.Field
                  name="neutral"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched &&
                      !field.state.meta.isValid
                    return (
                      <FieldSet>
                        <FieldGroup data-slot="checkbox-group">
                          <Field
                            orientation="horizontal"
                            data-invalid={isInvalid}
                          >
                            <Checkbox
                              id="neutral"
                              name={field.name}
                              checked={field.state.value}
                              onCheckedChange={(checked) =>
                                field.handleChange(
                                  checked === true,
                                )
                              }
                            />
                            <FieldLabel
                              htmlFor="neutral"
                              className="font-normal"
                            >
                              Neutral plan
                            </FieldLabel>
                          </Field>
                        </FieldGroup>
                        {isInvalid && (
                          <FieldError
                            errors={field.state.meta.errors}
                          />
                        )}
                      </FieldSet>
                    )
                  }}
                />
              </div>
            </div>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}

export default EditGameForm
