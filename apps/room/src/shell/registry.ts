import type { ClientStatus } from '@fpp/room-client'
import { createContext, useContext } from 'react'
import * as registered from '../features/index.ts'
import type { RoomFeature } from './feature.ts'

const PATH = /^[a-z0-9-]+$/

/**
 * The features of a registry module's namespace (`import * as registered from '../features/index.ts'`), by id. Two
 * features that claim one id, one status screen, one route or one command id throw here, naming both: a row that
 * collides with another finds out at load, not in a screen.
 */
export function featuresOf(
  namespace: Readonly<Record<string, RoomFeature>>,
): readonly RoomFeature[] {
  const features = Object.values(namespace).toSorted((a, b) => a.id.localeCompare(b.id))
  const claims = new Map<string, string>()
  const claim = (what: string, by: string) => {
    const other = claims.get(what)
    if (other !== undefined)
      throw new Error(`${what} is claimed by the features ${other} and ${by}`)
    claims.set(what, by)
  }
  for (const feature of features) {
    claim(`the id ${feature.id}`, feature.id)
    for (const status of Object.keys(feature.screens ?? {}) as ClientStatus[])
      claim(`the screen of status ${status}`, feature.id)
    if (feature.route !== undefined) {
      if (!PATH.test(feature.route.path))
        throw new Error(`the route of ${feature.id} is no path segment: ${feature.route.path}`)
      claim(`the route ${feature.route.path}`, feature.id)
    }
    for (const command of feature.commands ?? [])
      claim(`the command ${feature.id}.${command.id}`, feature.id)
  }
  return features
}

/** The room's features: every line of `src/features/index.ts`. */
export const FEATURES: readonly RoomFeature[] = featuresOf(registered)

const FeaturesContext = createContext<readonly RoomFeature[]>(FEATURES)

/** A test hands the shell another registry; the app never does. */
export const FeaturesProvider = FeaturesContext.Provider

export const useFeatures = (): readonly RoomFeature[] => useContext(FeaturesContext)

/** One kind of contribution of every feature, in its declared order. */
/** The docks' parts of the phone frame, in the docks' order. */
export const phoneDocks = (features: readonly RoomFeature[]) =>
  contributions(features, (feature) => feature.dock).flatMap(({ feature, phone }) =>
    phone === undefined ? [] : [{ ...phone, feature }],
  )

export function contributions<T extends { readonly order: number }>(
  features: readonly RoomFeature[],
  pick: (feature: RoomFeature) => T | readonly T[] | undefined,
): (T & { readonly feature: string })[] {
  return features
    .flatMap((feature) => {
      const found = pick(feature)
      const items: readonly T[] =
        found === undefined ? [] : Array.isArray(found) ? found : [found as T]
      return items.map((item) => ({ ...item, feature: feature.id }))
    })
    .toSorted((a, b) => a.order - b.order || a.feature.localeCompare(b.feature))
}
