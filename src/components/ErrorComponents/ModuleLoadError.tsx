import { Button } from '@/components/base/ui/button'
import { ErrorPage, MailLink } from './ErrorPage'

type ModuleLoadErrorProps = {
  status: 'reloading' | 'failed'
}

function ModuleLoadError({ status }: ModuleLoadErrorProps) {
  if (status === 'reloading') {
    return (
      <p role="status" className="px-1 py-4 text-base font-normal">
        Laddar om sidan...
      </p>
    )
  }

  return (
    <div role="alert">
      <ErrorPage title="Sidan kunde inte laddas">
        <p>
          Kontrollera din internetanslutning och ladda om sidan. Hjälper inte det, hör gärna av dig
          till <MailLink />.
        </p>
        <Button size="lg" onClick={() => window.location.reload()}>
          Ladda om
        </Button>
      </ErrorPage>
    </div>
  )
}

export default ModuleLoadError
