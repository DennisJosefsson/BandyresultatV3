import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

type ErrorPageProps = {
  title: string
  children: ReactNode
}

/** A message in place of a page that does not exist or could not be shown. */
export function ErrorPage({ title, children }: ErrorPageProps) {
  return (
    <div className="mt-2 flex max-w-prose flex-col items-start gap-4 px-1 pb-10 text-base font-normal">
      <h1 className="font-header text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
    </div>
  )
}

export function MailLink() {
  return (
    <a href="mailto:dennis@bandyresultat.se" className="underline">
      dennis@bandyresultat.se
    </a>
  )
}

/** Around an error that replaces the whole site, with its header and menu. */
export function ErrorShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-main-background font-sans text-foreground">
      <header className="flex h-14 items-center border-b bg-primary-foreground px-3 font-header font-semibold sm:px-4">
        <Link to="/" search={{ women: false }}>
          Bandyresultat
        </Link>
      </header>
      <main className="p-2 sm:p-4">{children}</main>
    </div>
  )
}
