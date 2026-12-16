// The search of /docs/search over the Pagefind index of this build, documentation pages only (the index's `type` filter). The page's words ride in the status line's data
// attributes, so this file holds no visible string.
type Hit = { url: string; excerpt: string; meta: { title?: string } }
type Pagefind = {
  search: (
    term: string,
    options: { filters: { type: string } },
  ) => Promise<{ results: { data: () => Promise<Hit> }[] }>
}

// Written by the build after the bundler ran, so the bundler must not try to resolve it.
const bundle = '/pagefind/pagefind.js'
const shown = 10

const input = document.querySelector<HTMLInputElement>('form[role="search"] input[name="q"]')
const line = document.querySelector<HTMLElement>('[data-search-status]')
const list = document.querySelector<HTMLOListElement>('[data-search-results]')

if (input && line && list) {
  let latest = 0
  let loading: Promise<Pagefind> | undefined

  const item = (hit: Hit): HTMLLIElement => {
    const row = document.createElement('li')
    const link = document.createElement('a')
    // The index names the built file; the site serves the page without its extension.
    link.href = hit.url.replace(/\.html$/, '')
    link.textContent = hit.meta.title ?? link.pathname
    // A block, not a paragraph: its title stays closer to it than to the result before.
    const excerpt = document.createElement('div')
    // Pagefind encodes the page's text and adds only <mark> around the words that matched.
    excerpt.innerHTML = hit.excerpt
    row.append(link, excerpt)
    return row
  }

  const search = async (term: string) => {
    const turn = ++latest
    if (term === '') {
      list.replaceChildren()
      line.textContent = ''
      return
    }
    try {
      loading ??= import(/* @vite-ignore */ bundle) as Promise<Pagefind>
      const { results } = await (await loading).search(term, { filters: { type: 'docs' } })
      const hits = await Promise.all(results.slice(0, shown).map((result) => result.data()))
      if (turn !== latest) return
      list.replaceChildren(...hits.map(item))
      line.textContent =
        results.length === 0
          ? (line.dataset.none ?? '')
          : (line.dataset.found ?? '').replace('{count}', String(results.length))
    } catch {
      loading = undefined
      if (turn !== latest) return
      list.replaceChildren()
      line.textContent = line.dataset.failed ?? ''
    }
  }

  input.value = new URLSearchParams(location.search).get('q') ?? ''
  input.addEventListener('input', () => void search(input.value.trim()))
  input.form?.addEventListener('submit', (event) => {
    event.preventDefault()
    history.replaceState(null, '', `?q=${encodeURIComponent(input.value.trim())}`)
    void search(input.value.trim())
  })
  void search(input.value.trim())
}
