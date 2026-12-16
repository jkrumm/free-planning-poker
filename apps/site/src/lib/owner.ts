import { identity } from '../components/schema/identity.ts'

// The owner fills these two: the lines of an address where documents can be served (street, "postcode city", country; no
// Postfach) and an e-mail address. § 5 DDG and § 18 Abs. 1 MStV ask for both; /imprint prints what is set.
export const ownerAddress: readonly string[] = []
export const ownerEmail: string = ''

/** What /imprint prints from the two constants. `complete` is false while one of them is empty. */
export function imprintBlock(
  address: readonly string[],
  email: string,
  locale: 'en' | 'de' = 'en',
) {
  const located = address.length > 0
  return {
    lines: [
      identity.author,
      ...(located ? address : [locale === 'de' ? 'München, Deutschland' : 'Munich, Germany']),
    ],
    email: email || undefined,
    complete: located && email !== '',
    responsible: located
      ? `Verantwortlich für den Inhalt gemäß § 18 Abs. 1 MStV: ${identity.author} (Anschrift wie oben)`
      : undefined,
  }
}
