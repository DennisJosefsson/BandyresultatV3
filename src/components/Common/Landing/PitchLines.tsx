import { cn } from '@/lib/utils/utils'

/** The markings of a bandy pitch, 100 by 60 metres, drawn to scale. */
export function PitchLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-2 -1 104 62"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      aria-hidden="true"
      className={cn('[&_*]:[vector-effect:non-scaling-stroke]', className)}
    >
      <path d="M0 0H100V60H0ZM50 0V60" />
      <circle cx={50} cy={30} r={5} />
      <Spot x={50} y={30} />
      <PitchEnd />
      <g transform="matrix(-1 0 0 1 100 0)">
        <PitchEnd />
      </g>
    </svg>
  )
}

/** Seven dashes from the sideline towards the penalty area. */
const dashes = 'v0.95m0 0.92'.repeat(7)

function PitchEnd() {
  return (
    <>
      {/* Goal */}
      <path d="M0 28.25H-1.8V31.75H0" />
      {/* Corners */}
      <path d="M1 0A1 1 0 0 1 0 1M0 59A1 1 0 0 1 1 60" />
      <path d={`M5 1${dashes}`} />
      <path d={`M5 59${dashes.replaceAll('v', 'v-').replaceAll('m0 ', 'm0 -')}`} />
      {/* Penalty area, with the free-stroke spots on its line */}
      <path d="M0 13A17 17 0 0 1 0 47" />
      <Spot x={12} y={30} />
      {[22, 38].map((y) => (
        <g key={y}>
          <circle cx={15} cy={y} r={5} />
          <Spot x={15} y={y} />
        </g>
      ))}
    </>
  )
}

function Spot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={0.3} fill="currentColor" stroke="none" />
}
