import type { ReactNode } from 'react'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'

type SerieSectionProps = {
  /** Leave out when the content has a heading of its own. */
  title?: string
  /** The id of the form that the button saves. No button without it. */
  formId?: string
  submitLabel?: string
  children: ReactNode
}

const SerieSection = ({ title, formId, submitLabel = 'Spara', children }: SerieSectionProps) => {
  return (
    <Card>
      {title ? (
        <CardHeader className="items-center">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {formId ? (
            <CardAction>
              <Button type="submit" form={formId}>
                {submitLabel}
              </Button>
            </CardAction>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent className="overflow-x-auto overflow-y-hidden py-1">{children}</CardContent>
    </Card>
  )
}

export default SerieSection
