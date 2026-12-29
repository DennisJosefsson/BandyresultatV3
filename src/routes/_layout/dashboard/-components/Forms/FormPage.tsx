import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'

/** For the link in `back`. */
export const backLinkClass =
  "flex w-fit flex-row items-center text-sm text-muted-foreground before:mr-1.5 before:content-['‹'] hover:text-foreground"

type FormPageProps = {
  title: string
  description?: ReactNode
  /** A link to the page above, with `backLinkClass`. */
  back: ReactNode
  /** Other buttons, shown before the one that saves. */
  actions?: ReactNode
  /** The id of the form that the button saves. No button without it. */
  formId?: string
  submitLabel?: string
  submitDisabled?: boolean
  children: ReactNode
}

/** The frame of a page with one form. */
const FormPage = ({
  title,
  description,
  back,
  actions,
  formId,
  submitLabel = 'Spara',
  submitDisabled,
  children,
}: FormPageProps) => {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-end justify-between gap-2">
        <div>
          {back}
          <h1 className="text-lg font-semibold">{title}</h1>
          {description ? <div className="text-sm text-muted-foreground">{description}</div> : null}
        </div>
        <div className="flex flex-row flex-wrap gap-2">
          {actions}
          {formId ? (
            <Button type="submit" form={formId} disabled={submitDisabled}>
              {submitLabel}
            </Button>
          ) : null}
        </div>
      </div>
      <Card>
        <CardContent className="overflow-x-auto overflow-y-hidden py-1">{children}</CardContent>
      </Card>
    </div>
  )
}

export default FormPage
