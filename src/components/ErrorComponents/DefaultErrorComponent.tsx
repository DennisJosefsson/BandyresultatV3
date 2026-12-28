import { getModuleLoadErrorStatus } from '@/lib/utils/moduleLoadErrors'
import type { ErrorComponentProps } from '@tanstack/react-router'
import ModuleLoadError from './ModuleLoadError'

function DefaultErrorComponent({
  ...errorProps
}: ErrorComponentProps) {
  const moduleLoadErrorStatus = getModuleLoadErrorStatus(errorProps.error)
  if (moduleLoadErrorStatus) {
    return <ModuleLoadError status={moduleLoadErrorStatus} />
  }
  if (errorProps.error instanceof Error) {
    const message = errorProps.error.message.includes(
      'Databaskoppling saknas',
    )
      ? `${errorProps.error.message}, hör gärna av dig till dennis@bandyresultat.se.'`
      : 'Oklart vad, hör gärna av dig till dennis@bandyresultat.se.'
    return (
      <div className="mt-10 flex flex-row justify-center">
        <span>Nu gick något fel... {message}</span>
      </div>
    )
  }
  return (
    <div className="mt-10 flex flex-row justify-center">
      <span>
        Nu gick något fel... Oklart vad, hör gärna av dig
        till dennis@bandyresultat.se.
      </span>
    </div>
  )
}

export default DefaultErrorComponent
