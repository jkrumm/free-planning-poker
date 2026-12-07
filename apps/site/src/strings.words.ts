/** The shape of a words object with its literals widened, so a translation has to fill exactly the English keys. */
export type Words<T> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly Words<Item>[]
    : { readonly [Key in keyof T]: Words<T[Key]> }
