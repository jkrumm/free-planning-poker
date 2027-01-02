/** The picture of a pasted room link, drawn by the join screen's own table (draw.ts takes it). */
import { SmallTable } from '@fpp/table/small'
import { createRoot } from 'react-dom/client'
import '../../src/index.css'
import './page.css'

/** Words in a picture are no catalogue's: a chat shows one picture for every language, as the head beside it is English. */
const WORDS = {
  site: 'Free-Planning-Poker.com',
  title: 'Take a seat',
  line: 'Planning poker, no sign-up',
  you: 'You',
} as const

const root = document.getElementById('root')
if (root === null) throw new Error('index.html has no #root')
/** `?table`: the same table with nothing on its felt and no seat of one's own, under the site's home card, which writes the page's language on it. */
const bare = new URLSearchParams(window.location.search).has('table')
createRoot(root).render(
  <div className="frame">
    <p className="site">
      <img src="/favicon.svg" alt="" width={24} height={24} />
      {WORDS.site}
    </p>
    {bare ? (
      <SmallTable people={6} />
    ) : (
      <SmallTable people={6} own={{ plate: WORDS.you, seated: false }}>
        <h1>{WORDS.title}</h1>
        <p>{WORDS.line}</p>
      </SmallTable>
    )}
  </div>,
)
