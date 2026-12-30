import type { ErrorComponentProps } from '@tanstack/react-router'
import { getModuleLoadErrorStatus } from '@/lib/utils/moduleLoadErrors'
import { Button } from '@/components/base/ui/button'
import ModuleLoadError from './ModuleLoadError'
import { ErrorPage, MailLink } from './ErrorPage'

const SimpleErrorComponent = ({ error, reset }: ErrorComponentProps) => {
  const moduleLoadErrorStatus = getModuleLoadErrorStatus(error)
  if (moduleLoadErrorStatus) {
    return <ModuleLoadError status={moduleLoadErrorStatus} />
  }
  const message = error instanceof Error ? error.message : null

  return (
    <ErrorPage title="Något gick fel">
      <p>
        Den här delen av sidan kunde inte visas. Händer det igen, maila gärna <MailLink />
        {message ? ' och ta med texten här nedanför.' : '.'}
      </p>
      {message ? (
        <p className="max-h-60 w-full overflow-y-auto border bg-card p-3 text-sm wrap-anywhere">
          {message}
        </p>
      ) : null}
      <Button size="lg" onClick={reset}>
        Försök igen
      </Button>
    </ErrorPage>
  )
}

export default SimpleErrorComponent
