import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/base/ui/select'

type DateStepperProps = {
  /** Says what the date is for, such as "Från". */
  label: string
  /** One for each date, in order. */
  options: Array<string>
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

const buttonStyles =
  'flex w-10 shrink-0 @max-[19rem]/records:w-9 items-center justify-center outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-30'

/** Goes one date back or forward, or straight to one from a menu. */
export function DateStepper({ label, options, value, min, max, onChange }: DateStepperProps) {
  return (
    <div className="flex h-10 min-w-0 flex-1 divide-x border bg-card">
      <button
        type="button"
        aria-label={`${label}: föregående`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={buttonStyles}
      >
        <ChevronLeft className="size-4" />
      </button>
      <Select
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next)
        }}
      >
        <SelectTrigger
          aria-label={label}
          className="min-w-0 flex-1 border-y-0 text-sm font-semibold tabular-nums hover:bg-muted data-[size=default]:h-full @max-[19rem]/records:px-2 @max-[19rem]/records:text-xs dark:bg-transparent dark:hover:bg-muted"
        >
          <SelectValue>{options[value]}</SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="max-h-[min(20rem,var(--available-height))]"
        >
          {options.map((option, index) =>
            index < min || index > max ? null : (
              <SelectItem key={option} value={index} className="text-sm tabular-nums">
                {option}
              </SelectItem>
            ),
          )}
        </SelectContent>
      </Select>
      <button
        type="button"
        aria-label={`${label}: nästa`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={buttonStyles}
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}
