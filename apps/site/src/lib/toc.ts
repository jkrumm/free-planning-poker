import type { MarkdownHeading } from 'astro'

/**
 * "On this page" lists the h2 of the text, and only on a page with four or more: a short page needs no list.
 */
export const pageToc = (headings: readonly MarkdownHeading[]) => {
  const toc = headings
    .filter((heading) => heading.depth === 2)
    .map((heading) => ({ id: heading.slug, label: heading.text, level: 2 }))
  return toc.length >= 4 ? toc : undefined
}
