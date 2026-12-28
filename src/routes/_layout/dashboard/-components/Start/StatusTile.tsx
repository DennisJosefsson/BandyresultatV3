import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/utils'
import { Card, CardContent } from '@/components/base/ui/card'

type StatusTileProps = {
  title: string
  value: ReactNode
  description: string
  alert?: boolean
  className?: string
}

const StatusTile = ({ title, value, description, alert = false, className }: StatusTileProps) => {
  return (
    <Card size="sm" className={cn('h-full', className)}>
      <CardContent className="flex flex-col">
        <span className="text-muted-foreground">{title}</span>
        <span
          className={cn(
            'flex flex-row items-center gap-1.5 text-2xl font-semibold tabular-nums',
            alert && 'text-destructive',
          )}
        >
          {value}
        </span>
        <span className="text-muted-foreground">{description}</span>
      </CardContent>
    </Card>
  )
}

export default StatusTile
