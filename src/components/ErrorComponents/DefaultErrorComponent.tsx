import type { ErrorComponentProps } from '@tanstack/react-router'
import { getModuleLoadErrorStatus } from '@/lib/utils/moduleLoadErrors'
import ModuleLoadError from './ModuleLoadError'
import { ErrorPage, MailLink } from './ErrorPage'

function DefaultErrorComponent({ error }: Pick<ErrorComponentProps, 'error'>) {
  const moduleLoadErrorStatus = getModuleLoadErrorStatus(error)
  if (moduleLoadErrorStatus) {
    return <ModuleLoadError status={moduleLoadErrorStatus} />
  }
  const isDatabaseError = error instanceof Error && error.message.includes('Databaskoppling saknas')

  return (
    <ErrorPage title="Något gick fel">
      <p>
        {isDatabaseError ? `${error.message}. ` : 'Sidan kunde inte visas. '}
        Försök igen om en stund. Hjälper inte det, hör gärna av dig till <MailLink />.
      </p>
    </ErrorPage>
  )
}

export default DefaultErrorComponent
