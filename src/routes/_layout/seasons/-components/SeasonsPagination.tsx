import type { ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentActive } from '@/components/Common/Tables/segmentStyles'
import { getPageNumbers } from '../-functions/getPageNumbers'

const route = getRouteApi('/_layout/seasons/')

const item =
  'flex h-9 min-w-0 flex-1 items-center justify-center text-sm font-medium tabular-nums text-muted-foreground @md/records:min-w-9 @md/records:flex-none @md/records:px-2'

const SeasonsPagination = () => {
  const count = route.useLoaderData({ select: (data) => data.count.count })
  const lastPage = Math.max(1, Math.ceil(count / 12))
  const currentPage = route.useSearch({ select: (s) => s.page }) ?? 1
  // The number in the address can be too high. No page is then marked.
  const page = Math.min(currentPage, lastPage)

  return (
    <nav aria-label="Sidor" className="flex w-full divide-x border bg-card @md/records:w-fit">
      <PageLink page={page - 1} disabled={page === 1} label="Föregående sida">
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
      </PageLink>
      {getPageNumbers(page, lastPage).map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden="true" className={item}>
            …
          </span>
        ) : (
          <PageLink
            key={number}
            page={number}
            isCurrent={number === currentPage}
            label={`Sida ${number}`}
          >
            {number}
          </PageLink>
        ),
      )}
      <PageLink page={page + 1} disabled={page === lastPage} label="Nästa sida">
        <ChevronRightIcon aria-hidden="true" className="size-4" />
      </PageLink>
    </nav>
  )
}

type PageLinkProps = {
  page: number
  label: string
  isCurrent?: boolean
  disabled?: boolean
  children: ReactNode
}

function PageLink({ page, label, isCurrent = false, disabled = false, children }: PageLinkProps) {
  return (
    <route.Link
      to="/seasons"
      search={(prev) => ({ ...prev, page })}
      disabled={disabled}
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      className={cn(
        item,
        'outline-none hover:text-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-40',
        isCurrent && segmentActive,
      )}
    >
      {children}
    </route.Link>
  )
}

export default SeasonsPagination
