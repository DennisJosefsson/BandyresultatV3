import { useCopyToClipboard } from 'usehooks-ts'
import { useCanGoBack, useLocation, useRouter } from '@tanstack/react-router'
import { clientEnv } from '@/lib/env/clientEnv'
import { Button } from '@/components/base/ui/button'

const CompareActions = () => {
  const [copiedText, copy] = useCopyToClipboard()
  const href = useLocation({ select: (location) => location.href })
  const router = useRouter()
  const canGoBack = useCanGoBack()

  return (
    <>
      <Button onClick={() => copy(clientEnv.VITE_SITE_PROD_URL + href)}>
        {copiedText ? 'Kopierad!' : 'Länk'}
      </Button>
      {canGoBack ? <Button onClick={() => router.history.back()}>Tillbaka</Button> : null}
    </>
  )
}

export default CompareActions
