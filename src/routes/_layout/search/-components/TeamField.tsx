import { ChevronDownIcon, XIcon } from 'lucide-react'
import { Combobox } from '@base-ui/react/combobox'
import { cn } from '@/lib/utils/utils'
import { Field, inputStyles } from './fields'

export type TeamOption = { value: number; label: string; women: boolean }

type TeamFieldProps = {
  id: string
  label: string
  placeholder: string
  teams: Array<TeamOption>
  value: number | undefined
  disabled?: boolean
  error?: string
  onChange: (team: TeamOption | null) => void
}

const iconButton =
  'absolute inset-y-0 flex w-9 items-center justify-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50'

/** A menu of teams that is narrowed down by typing. */
export function TeamField({
  id,
  label,
  placeholder,
  teams,
  value,
  disabled = false,
  error,
  onChange,
}: TeamFieldProps) {
  const selected = teams.find((team) => team.value === value) ?? null

  return (
    <Field id={id} label={label} error={error}>
      <Combobox.Root
        items={teams}
        value={selected}
        onValueChange={onChange}
        isItemEqualToValue={(a, b) => a.value === b.value}
        disabled={disabled}
        autoHighlight
      >
        <div className="relative">
          <Combobox.Input
            id={id}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            className={cn(
              inputStyles,
              'w-full min-w-0 border border-input pr-9 pl-2.5 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 disabled:opacity-50',
              selected && 'pr-17',
            )}
          />
          <Combobox.Clear
            aria-label={`Ta bort ${label.toLowerCase()}`}
            className={cn(iconButton, 'right-8')}
          >
            <XIcon className="size-4" />
          </Combobox.Clear>
          <Combobox.Trigger
            aria-label={`Visa alla, ${label.toLowerCase()}`}
            className={cn(iconButton, 'right-0')}
          >
            <ChevronDownIcon className="size-4" />
          </Combobox.Trigger>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="isolate z-50">
            <Combobox.Popup className="max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain bg-popover text-popover-foreground shadow-sm ring-1 ring-foreground/10">
              <Combobox.Empty className="px-2.5 py-2 text-sm font-normal text-muted-foreground empty:hidden">
                Inget lag med det namnet.
              </Combobox.Empty>
              <Combobox.List>
                {(team: TeamOption) => (
                  <Combobox.Item
                    key={team.value}
                    value={team}
                    className="cursor-default px-2.5 py-2 text-sm font-medium outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-semibold"
                  >
                    {team.label}
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </Field>
  )
}
