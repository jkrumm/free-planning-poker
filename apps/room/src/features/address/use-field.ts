import type { FieldLike } from 'basalt-ui'
import { useState } from 'react'

/**
 * A field of a submit form (`FormField field={…}`): unlike a store control it marks nothing as changed, since nothing
 * applies until the form is sent.
 */
export function useField(initial: string) {
  const [value, set] = useState(initial)
  const field: FieldLike<string> = {
    state: { value, meta: { errors: [] } },
    handleChange: set,
    handleBlur: () => {},
  }
  return { value, set, field }
}
