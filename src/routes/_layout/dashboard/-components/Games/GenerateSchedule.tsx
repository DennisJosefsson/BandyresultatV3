import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/base/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/base/ui/input-group'
import { getToday } from '@/lib/utils/getToday'
import { getRouteApi } from '@tanstack/react-router'
import { CopyIcon, XIcon } from 'lucide-react'
import { useCopyToClipboard } from 'usehooks-ts'
import { useGeneratedScheduleForm } from '../../-hooks/games/useGeneratedScheduleForm'

const route = getRouteApi(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/generateschedule',
)

const GenerateSchedule = () => {
  const [copiedText, copy] = useCopyToClipboard()
  const csvString = route.useLoaderData({
    select: (s) => s.csvString,
  })

  const form = useGeneratedScheduleForm()

  return (
    <div>
<div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <form
          id="generatedScheduleForm"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field
              name="gameArray"
              mode="array"
            >
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched &&
                  !field.state.meta.isValid
                return (
                  <FieldSet className="w-full gap-4">
                    <FieldLegend variant="label">
                      Matcher
                    </FieldLegend>
                    <FieldGroup className="gap-4">
                      {field.state.value.map(
                        (game, index) => (
                          <form.Field
                            key={index}
                            name={`gameArray[${index}].date`}
                            children={(subField) => {
                              const isSubFieldInvalid =
                                subField.state.meta
                                  .isTouched &&
                                !subField.state.meta.isValid
                              return (
                                <Field
                                  orientation="horizontal"
                                  data-invalid={
                                    isSubFieldInvalid
                                  }
                                  className="flex flex-row items-center justify-start"
                                >
                                  <FieldLabel
                                    htmlFor={`gamearray-date-${index}`}
                                    className="min-w-0 flex-1"
                                  >
                                    {game.homeName} -{' '}
                                    {game.awayName}
                                  </FieldLabel>
                                  <FieldContent>
                                    <InputGroup className="w-60">
                                      <InputGroupInput
                                        id={`gamearray-date-${index}`}
                                        name={subField.name}
                                        value={
                                          subField.state
                                            .value
                                        }
                                        onBlur={
                                          subField.handleBlur
                                        }
                                        onChange={(e) =>
                                          subField.handleChange(
                                            e.target.value,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="T.ex. 2025-12-26"
                                        type="text"
                                      />

                                      <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                          type="button"
                                          variant="ghost"
                                          onClick={() =>
                                            subField.setValue(
                                              getToday(),
                                            )
                                          }
                                          aria-label="Lägg till dagens datum"
                                        >
                                          Idag
                                        </InputGroupButton>
                                        <InputGroupButton
                                          type="button"
                                          variant="ghost"
                                          onClick={() =>
                                            field.removeValue(
                                              index,
                                            )
                                          }
                                          aria-label={`Ta bort ${index}`}
                                        >
                                          <XIcon />
                                        </InputGroupButton>
                                      </InputGroupAddon>
                                    </InputGroup>
                                    {isSubFieldInvalid && (
                                      <FieldError
                                        errors={
                                          subField.state
                                            .meta.errors
                                        }
                                      />
                                    )}
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                        ),
                      )}
                    </FieldGroup>
                    {isInvalid && (
                      <FieldError
                        errors={field.state.meta.errors}
                      />
                    )}
                  </FieldSet>
                )
              }}
            </form.Field>
          </FieldGroup>
        </form>
        <div>
          <div className="grid w-full gap-4">
            <InputGroup>
              <InputGroupTextarea
                id="textarea-code-32"
                placeholder="CSV"
                className="min-h-50"
                value={csvString}
                readOnly
              />

              <InputGroupAddon
                align="block-start"
                className="border-b"
              >
                <InputGroupText className="font-mono font-medium">
                  CSV
                </InputGroupText>

                <InputGroupButton
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => copy(csvString)}
                >
                  <CopyIcon />
                </InputGroupButton>
                <InputGroupText className="font-mono font-medium">
                  {copiedText ? 'Kopierad!' : ''}
                </InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GenerateSchedule
