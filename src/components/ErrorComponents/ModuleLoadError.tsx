import { Button } from '@/components/base/ui/button'

type ModuleLoadErrorProps = {
  status: 'reloading' | 'failed'
}

function ModuleLoadError({ status }: ModuleLoadErrorProps) {
  if (status === 'reloading') {
    return (
      <div role="status" className="mt-10 flex flex-row justify-center">
        <p>Laddar om sidan...</p>
      </div>
    )
  }

  return (
    <div role="alert" className="mx-2 mt-10 flex flex-col items-center gap-4 text-center">
      <p>
        En del av sidan kunde inte laddas. Kontrollera din internetanslutning och ladda om sidan.
        Hjälper inte det, hör gärna av dig till dennis@bandyresultat.se.
      </p>
      <Button onClick={() => window.location.reload()}>Ladda om</Button>
    </div>
  )
}

export default ModuleLoadError
