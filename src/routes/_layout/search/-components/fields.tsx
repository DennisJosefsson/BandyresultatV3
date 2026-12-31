import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/base/ui/select'
import { Input } from '@/components/base/ui/input'
import type { Option } from './options'

export const labelStyles = 'text-sm font-medium'

/** Text that is typed is 16 px on phones, as iOS zooms in on anything smaller. */
export const inputStyles = 'h-10 scroll-mb-28 bg-card text-base md:text-sm'

export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-4">
      <h2 className="font-header text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

type FieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={labelStyles}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-message`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-message`} className="text-xs font-normal text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type SelectFieldProps<T> = {
  id?: string
  /** Needed when no label points to it. */
  ariaLabel?: string
  options: Array<Option<T>>
  value: T
  onChange: (value: T) => void
}

export function SelectField<T extends string | number>({
  id,
  ariaLabel,
  options,
  value,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className="w-full min-w-0 scroll-mb-28 bg-card text-sm data-[size=default]:h-10"
      >
        <SelectValue>{options.find((option) => option.value === value)?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        className="max-h-[min(20rem,var(--available-height))]"
      >
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="text-sm">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

type SegmentFieldProps<T> = {
  label: string
  options: Array<Option<T>>
  value: T
  onChange: (value: T) => void
}

/** A few choices next to each other. Four of them take two rows on narrow screens. */
export function SegmentField<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentFieldProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className={cn(labelStyles, 'mb-1.5')}>{label}</legend>
      <div
        className={cn(
          'grid gap-px border bg-border',
          options.length === 4 ? 'grid-cols-2 @xs/records:grid-cols-4' : 'grid-cols-3',
        )}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-9 scroll-mb-28 bg-card px-1 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring',
              value === option.value &&
                'bg-primary text-primary-foreground hover:text-primary-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

type GoalFieldProps<T> = {
  id: string
  label: string
  operators: Array<Option<T>>
  operator: T
  value: number | undefined
  error?: string
  min?: number
  onOperatorChange: (operator: T) => void
  onChange: (value: number | undefined) => void
}

export function GoalField<T extends string>({
  id,
  label,
  operators,
  operator,
  value,
  error,
  min,
  onOperatorChange,
  onChange,
}: GoalFieldProps<T>) {
  return (
    <Field id={id} label={label} error={error}>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
        <SelectField
          ariaLabel={`${label}, jämförelse`}
          options={operators}
          value={operator}
          onChange={onOperatorChange}
        />
        <Input
          id={id}
          type="number"
          min={min}
          step={1}
          value={value ?? ''}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-message` : undefined}
          onChange={(event) =>
            onChange(event.target.value === '' ? undefined : event.target.valueAsNumber)
          }
          className={inputStyles}
        />
      </div>
    </Field>
  )
}
