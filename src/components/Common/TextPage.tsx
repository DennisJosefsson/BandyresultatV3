import Markdown from 'react-markdown'
import { RecordPage } from './Records/RecordLayout'

type TextPageProps = {
  title: string
  /** Markdown. Its headings start at the second level. */
  text: string
}

export function TextPage({ title, text }: TextPageProps) {
  return (
    <div className="@container/records mt-2 px-1">
      <RecordPage title={title}>
        <article className="prose -mt-4 font-normal text-foreground dark:prose-invert prose-headings:font-header prose-headings:font-semibold prose-h2:mt-8 prose-h2:mb-3 prose-h2:text-lg @3xl/records:prose-h2:text-xl prose-a:font-medium prose-a:wrap-break-word">
          <Markdown>{text}</Markdown>
        </article>
      </RecordPage>
    </div>
  )
}
