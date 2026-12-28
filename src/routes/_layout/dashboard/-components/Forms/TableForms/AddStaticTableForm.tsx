import CustomNumberInput from '@/components/Common/CustomNumberInput'
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/base/ui/field'
import { useAddStaticTableForm } from '../../../-hooks/staticTables/useAddStaticTableForm'

const AddStaticTableForm = () => {
  const form = useAddStaticTableForm()

  return (
    <div>
<form
        id="staticTableForm"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup className="min-w-[69rem]">
          <form.Field
            name="tableArray"
            mode="array"
          >
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched &&
                !field.state.meta.isValid
              return (
                <FieldSet className="gap-5">
                  <FieldLegend variant="label">
                    <div className="grid grid-cols-[10rem_repeat(9,6rem)] gap-2">
                      <span className="w-40">Lag</span>
                      <span className="w-24">Position</span>
                      <span className="w-24">Matcher</span>
                      <span className="w-24">Vinst</span>
                      <span className="w-24">Oavgjort</span>
                      <span className="w-24">Förlust</span>
                      <span className="w-24">
                        Gjorda mål
                      </span>
                      <span className="w-24">
                        Insläppta mål
                      </span>
                      <span className="w-24">
                        Målskillnad
                      </span>
                      <span className="w-24">Poäng</span>
                    </div>
                  </FieldLegend>
                  <FieldGroup className="gap-4">
                    {field.state.value.map(
                      (team, index) => (
                        <div
                          key={`div-${index}`}
                          className="grid grid-cols-[10rem_repeat(9,6rem)] gap-2"
                        >
                          <FieldLabel
                            htmlFor={`tableArray[${index}].position`}
                            className="sticky left-0 z-10 w-full bg-card pr-2 text-sm"
                          >
                            {team.teamName}
                          </FieldLabel>
                          <form.Field
                            key={`tablearray-position-${index}`}
                            name={`tableArray[${index}].position`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-position-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Position"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />

                          <form.Field
                            key={`tablearray-games-${index}`}
                            name={`tableArray[${index}].games`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-games-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Matcher"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-won-${index}`}
                            name={`tableArray[${index}].won`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-won-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Vinster"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-draw-${index}`}
                            name={`tableArray[${index}].draw`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-draw-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Oavgjort"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-lost-${index}`}
                            name={`tableArray[${index}].lost`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-lost-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Förluster"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-scoredGoals-${index}`}
                            name={`tableArray[${index}].scoredGoals`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-scoredGoals-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Gjorda mål"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-concededGoals-${index}`}
                            name={`tableArray[${index}].concededGoals`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-concededGoals-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Insläppta mål"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-goalDifference-${index}`}
                            name={`tableArray[${index}].goalDifference`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-goalDifference-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Målskillnad"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`tablearray-points-${index}`}
                            name={`tableArray[${index}].points`}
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
                                  <FieldContent>
                                    <div>
                                      <CustomNumberInput
                                        inputGroupClassName="w-24"
                                        id={`tablearray-points-${index}`}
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
                                            e.target
                                              .valueAsNumber,
                                          )
                                        }
                                        aria-invalid={
                                          isSubFieldInvalid
                                        }
                                        placeholder="Poäng"
                                        incrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value + 1,
                                          )
                                        }
                                        decrementer={() =>
                                          subField.setValue(
                                            subField.state
                                              .value - 1,
                                          )
                                        }
                                        error={{
                                          hasErrorField: true,
                                          errorBoolean:
                                            isSubFieldInvalid,
                                          errors:
                                            subField.state
                                              .meta.errors,
                                        }}
                                      />
                                    </div>
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                        </div>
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
    </div>
  )
}

export default AddStaticTableForm
