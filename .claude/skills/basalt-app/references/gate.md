# Gate an app

An app that shows nothing until the visitor proves who they are takes one of two shapes. Pick by what the visitor sees.

| Shape    | The visitor sees                                           | Where the gate lives                                                 |
| -------- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| Redirect | A sign-in route; the URL changes to `/login`               | `beforeLoad` of the `_app` layout route, with `login` outside `_app` |
| In place | A lock screen on the same URL, which drops again on demand | A component that renders the lock screen instead of its children     |

## Redirect

Throw from `beforeLoad` of `_app`, never of the root: `login` sits outside `_app`, and loaders fire before any gate component renders, so a component gate cannot stop a guarded page's loader.

```tsx
export const Route = createFileRoute('/_app')({
  beforeLoad: () => {
    if (!hasSession()) throw redirect({ to: '/login' }) // hasSession: the app's own check
  },
  component: AppLayout,
})
```

## In place

For a PIN or lock that keeps the URL (and may drop the instant the tab hides), wrap the `_app` layout's content. The lock screen replaces the children and never sits above them: a covered page stays in the tab order and in the accessibility tree.

```tsx
function AppLayout() {
  const locked = useLocked() // the app's store: true until unlocked, true again on lock()
  if (locked) return <LockScreen /> // a <Page landmark> with no shell, like `login`
  return (
    <AppShell nav={NAV} brand={{ name: 'App' }}>
      <Outlet />
    </AppShell>
  )
}
```

- Drop the lock from `visibilitychange` (`document.visibilityState === 'hidden'`) and `pagehide`, added in an effect and removed in its cleanup.
- Child loaders still run while the lock is up, and the query cache keeps what they fetched. The server session is what protects the data; a lock that must also forget it calls `queryClient.clear()` when it drops.
- A route search or hash is untouched: the lock is state, not a route, so the visitor returns to the page they left.

## The pages lane

`init` seeds `e2e/app.spec.ts` on `/` with `expectShellInvariants`. Behind a gate `/` is the lock or sign-in screen with no shell, and the built app has no API, so that spec cannot pass. Replace it with two tests: the gate screen and the signed-in frame. `vite preview` serves the app, and `page.route` answers its API, so the lane needs no server and no real session. Playwright runs the last registered route first.

```ts
import { expect, test } from '@playwright/test'
import { expectShellInvariants, quality } from 'basalt-ui/testing'

const SESSION = '**/api/session' // the app's own endpoint

test('the gate screen is accessible', async ({ page }) => {
  await page.route(SESSION, (route) => route.fulfill({ status: 401 }))
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Unlock' })).toBeVisible() // the app's own words
  await quality.axe(page)
})

test('the signed-in app holds its frame', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route(SESSION, (route) => route.fulfill({ json: { user: 'test' } }))
  await page.goto('/')
  await page.getByLabel('PIN').fill('1234') // an in-place lock: unlock through the screen, as a person does
  await page.getByRole('button', { name: 'Unlock' }).click()
  await quality.axe(page)
  await expectShellInvariants(page)
  expect(errors).toEqual([])
})
```

Answer every other call the first page reads the same way (`**/api/**` registered before `SESSION`). A lane against a real API signs in once in a Playwright setup project and passes its `storageState` to the project; a repo with no API in CI deletes `playwright.config.ts`, `e2e/` and the `test` script, and leaves the gate to the parts lane.

## Frames of a gated app

`basalt-ui shot` loads the built app under its own static server. Under an in-place lock every route draws the same screen, so shoot one route for it (several trip the same-content warning). A 401 from the session call is what draws the lock, and `shot` fails the page on it unless the run expects it:

```sh
./node_modules/.bin/basalt-ui shot / --dist dist --api /api=http://127.0.0.1:<port> --expect-status 401 --out .shots/lock
```

For the signed-in frames the session reaches the page one of three ways, and `shot` never prints or writes a value:

| The app reads its session from | Flag                                            |
| ------------------------------ | ----------------------------------------------- |
| A cookie (document or API)     | `--cookie sid=@env:SESSION`                     |
| A `localStorage` key           | `--local-storage key=@env:NAME`                 |
| A header on API calls only     | `--header authorization=@env:NAME` with `--api` |

`--cookie` is set on the browser for the app origin, so the document load carries it and the proxy forwards it to the API; `--header` never rides a document load. A remote `--api` origin must be https once any of the three is set; loopback may be http. A lock that is client state alone (a PIN typed on the screen) has no flag: shoot it locked, and test the unlocked frame in the pages lane.
