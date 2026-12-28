import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'

type SerieSectionProps = {
  /** Leave out when the content has a heading of its own. */
  title?: string
  children: ReactNode
}

const SerieSection = ({ title, children }: SerieSectionProps) => {
  return (
    <Card>
      {title ? (
        <CardHeader>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
        </CardHeader>
      ) : null}
      <CardContent className="overflow-x-auto">{children}</CardContent>
    </Card>
  )
}

export default SerieSection
