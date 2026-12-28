import { Input } from '@/components/base/ui/input'

type ListSearchProps = {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
  /** How many rows that are shown, and how many there are. */
  shown: number
  total: number
}

const ListSearch = ({ value, onChange, label, placeholder, shown, total }: ListSearchProps) => {
  return (
    <div className="flex flex-row items-center gap-4">
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className="max-w-md"
      />
      <span className="shrink-0 text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {shown === total ? total : `${shown} av ${total}`}
      </span>
    </div>
  )
}

export default ListSearch
