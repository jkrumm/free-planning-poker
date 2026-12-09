/**
 * The interface harness's page: mounts the room app on one named state in one locale, from its address
 * (`?state=<feature>--<name>&locale=<locale>`). The theme and reduced motion are the browser's, which the test sets
 * (mount.ts). It is the app of src/main.tsx with the fixture's `AppEnv`; nothing is styled here.
 */
/// <reference types="vite/client" />
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import type { Messages } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { pseudoMessages } from 'basalt-ui/testing'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppEnvProvider } from '../../src/app-env.tsx'
import { BasaltRoot } from '../../src/basalt-root.tsx'
import { activatorOf, i18n } from '../../src/i18n.ts'
import { routeErrorRecorder } from '../../src/features/errors/capture.ts'
import '../../src/index.css'
import { createAppRouter } from '../../src/router.ts'
import { STATES, type Locale } from './cases.ts'
import { fixtureOf } from './fixtures.ts'

const catalogues = import.meta.glob<{ readonly messages: Messages }>(
  '../../../../packages/i18n/locales/*/*.po',
)

const messagesOf = async (language: string): Promise<Messages> => {
  const files = Object.entries(catalogues).filter(([path]) => path.endsWith(`/${language}.po`))
  const loaded = await Promise.all(files.map(([, load]) => load()))
  return Object.assign({}, ...loaded.map((catalogue) => catalogue.messages)) as Messages
}

const query = new URLSearchParams(window.location.search)
const state = STATES.find((item) => `${item.feature}--${item.name}` === query.get('state'))
if (state === undefined) throw new Error(`no state ${query.get('state')}`)
const locale = (query.get('locale') ?? 'en') as Locale

const activate = activatorOf(catalogues)
const { path, env } = fixtureOf(state, activate)
if (locale === 'pseudo') {
  i18n.load('en', pseudoMessages(await messagesOf('en'), await messagesOf('de')))
  i18n.activate('en')
} else await activate(locale)

const router = createAppRouter({
  history: createMemoryHistory({ initialEntries: [path] }),
  caught: routeErrorRecorder(env.telemetry),
})
const root = document.getElementById('root')
if (root === null) throw new Error('index.html has no #root')
createRoot(root).render(
  <StrictMode>
    <AppEnvProvider value={env}>
      <I18nProvider i18n={i18n}>
        <BasaltRoot>
          <RouterProvider router={router} />
        </BasaltRoot>
      </I18nProvider>
    </AppEnvProvider>
  </StrictMode>,
)
