import { describe, expect, test } from 'bun:test'
import { listFiles, outputRoot, readText, realOutputs } from './output.ts'

/** What a text once said about a room that does not exist: the room has one table, nothing sorts, no bar takes a click. */
const refused = [
  // en, de, es, fr, pt-br, zh: a grid of seats, cards sorted into columns, a click on a bar
  'grid of seats',
  'grid view',
  'sort into columns',
  'click on any bar',
  'raster von plätzen',
  'rasteransicht',
  'wert in spalten',
  'klick auf einen balken',
  'cuadrícula de asientos',
  'vista de cuadrícula',
  'en columnas por valor',
  'clic en cualquier barra',
  'grille de places',
  'vue grille',
  'en colonnes par valeur',
  'clic sur une barre',
  'grade de lugares',
  'visualização em mesa e outra em grade',
  'em colunas por valor',
  'clique em qualquer barra',
  '座位网格',
  '网格视图',
  '按数值排成列',
  '点任意一根条',
]

describe.each(realOutputs)('the texts describe the room, build %s', (output) => {
  test('no published page, twin or feed names a grid or sorted columns', async () => {
    const root = outputRoot(output)
    const found: string[] = []
    for (const file of await listFiles(root)) {
      if (!/\.(?:html|md|txt|xml|json)$/.test(file)) continue
      const text = (await readText(root, file)).toLowerCase()
      for (const phrase of refused) if (text.includes(phrase)) found.push(`${file}: ${phrase}`)
    }
    expect(found).toEqual([])
  })
})
