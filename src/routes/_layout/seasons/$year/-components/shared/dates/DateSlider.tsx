import { Slider } from '@/components/base/ui/slider'
import { getMonthMarks } from '../../../-functions/devAndInt/getMonthMarks'

type DateSliderProps = {
  dates: Array<string>
  /** Read out for each date, in the same order. */
  options: Array<string>
  /** One label for each handle. */
  labels: Array<string>
  value: Array<number>
  /** The first date that can be chosen. */
  min?: number
  onChange: (value: Array<number>) => void
  /** Called when the handle is let go. */
  onCommit: (value: Array<number>) => void
}

/** The whole season as a line to drag along, with the months marked. */
export function DateSlider({
  dates,
  options,
  labels,
  value,
  min = 0,
  onChange,
  onCommit,
}: DateSliderProps) {
  return (
    // The handles reach outside the slider when they are touched.
    <div className="px-2">
      <Slider
        value={value}
        onValueChange={(next) => onChange([next].flat())}
        onValueCommitted={(next) => onCommit([next].flat())}
        min={min}
        // A handle can pass the other one, so a single day can grow both ways.
        thumbCollisionBehavior="swap"
        max={dates.length - 1}
        getThumbLabel={(index) => labels[index]}
        getThumbText={(index) => options[index]}
      />
      {/* As wide as the way the middle of a handle can move. */}
      <div
        aria-hidden
        className="relative mx-2 h-6 text-xs font-normal text-muted-foreground select-none"
      >
        {getMonthMarks(dates, min).map((mark) => (
          <span
            key={mark.position}
            className="absolute border-l pt-1.5 pl-1 leading-none"
            style={{ left: `${mark.position}%` }}
          >
            {mark.label}
          </span>
        ))}
      </div>
    </div>
  )
}
