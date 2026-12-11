export type Catalogue = { readonly messages: Record<string, unknown> }

/** Every feature's catalogue of one language as one object: what a file of `src/catalogues/` exports. */
export const merged = (files: Readonly<Record<string, Catalogue>>): Record<string, unknown> =>
  Object.assign({}, ...Object.values(files).map((file) => file.messages))
