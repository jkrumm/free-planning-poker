/**
 * The sheet of chapter 8: three short lists a reader copies into an invitation. basalt-ui's SiteCodeBlock copies the text of its
 * `<pre>` as it reads, so the lists stand in one and are set as a sheet. Rendered at build time; without JavaScript it is text to select.
 */
import { SiteCodeBlock } from 'basalt-ui/static'
import type { GuideWords } from '../../strings.guide.en.ts'
import s from './sheet.module.css'

export type SheetProps = {
  readonly words: GuideWords['sheet']
  /** Each item with its box, as it is copied. */
  readonly lists: readonly { readonly title: string; readonly items: readonly string[] }[]
}

export function Sheet({ words, lists }: SheetProps) {
  return (
    <div className={s.sheet}>
      <SiteCodeBlock copyLabel={words.copy} copiedLabel={words.copied} action={words.copy}>
        <pre className={s.text}>
          <strong>{words.title}</strong>
          {lists.map((list) => (
            <span key={list.title} className={s.list}>
              <b>{list.title}</b>
              {list.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          ))}
        </pre>
      </SiteCodeBlock>
    </div>
  )
}
