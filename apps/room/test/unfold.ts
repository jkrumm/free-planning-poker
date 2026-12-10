/** Opens every group's step of the settings that are on the page, so what stands behind it can be used. */
export async function unfoldSettings(seat: {
  readonly click: (element: Element) => Promise<unknown>
}): Promise<void> {
  const closed = '[data-testid="settings-more"][aria-expanded="false"]'
  for (const step of document.querySelectorAll(closed)) await seat.click(step)
}
