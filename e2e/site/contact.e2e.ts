import { expect, test, type Locator, type Page } from '@playwright/test'
import { away, origin, serve } from './serve.ts'

const fields = ['Name', 'Email', 'Subject', 'Message']
const clear = 'rgba(0, 0, 0, 0)'

const styleOf = (part: Locator) =>
  part.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      border: `${style.borderTopStyle} ${style.borderTopWidth}`,
      borderColor: style.borderTopColor,
      background: style.backgroundColor,
    }
  })

const open = async (page: Page, scheme: 'light' | 'dark') => {
  await page.emulateMedia({ colorScheme: scheme })
  await serve(page, away)
  await page.goto(`${origin}/contact`)
}

const send = (page: Page) => page.getByRole('button', { name: 'Send message' }).click()

const fill = async (page: Page) => {
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Subject').fill('A question')
}

for (const scheme of ['light', 'dark'] as const) {
  test(`the fields have a border and the button a background, ${scheme}`, async ({ page }) => {
    await open(page, scheme)
    for (const name of fields) {
      const style = await styleOf(page.getByLabel(name, { exact: true }))
      expect(style.border, name).toBe('solid 1px')
      expect(style.borderColor, name).not.toBe(clear)
    }
    const button = await styleOf(page.getByRole('button', { name: 'Send message' }))
    expect(button.background).not.toBe(clear)
  })
}

test('an empty message shows its error beside the button', async ({ page }) => {
  await open(page, 'light')
  await send(page)
  const status = page.getByRole('status')
  await expect(status).toContainText('Email not sent: please check the fields')
  await expect(status).toHaveAttribute('data-state', 'failed')
})

test('a sent message shows its thanks', async ({ page }) => {
  await open(page, 'light')
  await fill(page)
  await page.getByLabel('Name', { exact: true }).fill('Ada')
  await page.getByLabel('Message').fill('Hello')
  const [request] = await Promise.all([page.waitForRequest(`${origin}/api/contact`), send(page)])
  expect(request.method()).toBe('POST')
  expect(request.headers()['content-type']).toBe('application/json')
  expect(request.postDataJSON()).toEqual({
    name: 'Ada',
    email: 'ada@example.com',
    subject: 'A question',
    message: 'Hello',
  })
  const status = page.getByRole('status')
  await expect(status).toContainText('Thank you for your message')
  await expect(status).toHaveAttribute('data-state', 'sent')
})

test('a message the server refuses says why', async ({ page }) => {
  await open(page, 'light')
  await page.route(`${origin}/api/contact`, (route) => route.fulfill({ status: 429 }))
  await fill(page)
  await send(page)
  await expect(page.getByRole('status')).toContainText('too many messages')
  await expect(page.getByRole('status')).toHaveAttribute('data-state', 'failed')
})
