/** The page's sentences with their figures: a {name} that is no figure and not given fails the build. */
import { createFormat } from 'basalt-ui/core/format'
import { story as figures } from '../../data/story.ts'

export const format = createFormat({ locale: 'en', timeZone: 'UTC' })

export type FigureName = keyof typeof figures

/** A session number is a name, so it takes no separator. */
const NAMES: ReadonlySet<string> = new Set<FigureName>(['found'])

export const figureText = (name: FigureName) =>
  NAMES.has(name) ? String(figures[name].value) : format.number(figures[name].value)

/** A small count in a sentence is a word: {swaps:word} is seven, {spoiled:Word} opens a sentence with Three. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

function spelled(name: FigureName, form: string): string {
  const word = WORDS[figures[name].value]
  if (word === undefined) throw new Error(`no word for ${name}: ${figures[name].value}`)
  return form === 'Word' ? word.charAt(0).toUpperCase() + word.slice(1) : word
}

export function filled(
  text: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return text.replaceAll(/\{(\w+)(?::(\w+))?\}/g, (_, name: string, form?: string) => {
    const given = values[name]
    if (given !== undefined) return typeof given === 'number' ? format.number(given) : given
    if (!(name in figures)) throw new Error(`no figure {${name}} for: ${text}`)
    const figure = name as FigureName
    return form === undefined ? figureText(figure) : spelled(figure, form)
  })
}

const REPOSITORY = 'https://github.com/jkrumm/free-planning-poker'

/** A file or folder of the repository on GitHub. */
export const sourceUrl = (path: string) =>
  `${REPOSITORY}/${/\.\w+$/.test(path) ? 'blob' : 'tree'}/master/${path}`
