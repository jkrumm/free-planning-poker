import type { ReactNode } from 'react'
import { BasaltWords } from '../landing/basalt-words.tsx'

/** What every island of the page takes: the page's language as a BCP 47 tag, and the island's own words in it. */
export type IslandProps<Words> = { locale: string; words: Words }

/** The frame of one island: its width and its name, and basalt-ui's words and formats in the language of the page. */
export function Island({
  locale,
  name,
  children,
}: {
  locale: string
  name: string
  children: ReactNode
}) {
  return (
    <div className="@container flex w-full flex-col gap-4" data-stats={name} data-shot={name}>
      <BasaltWords locale={locale}>{children}</BasaltWords>
    </div>
  )
}
