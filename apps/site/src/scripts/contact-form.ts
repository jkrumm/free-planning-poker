import { answerFor, contactEndpoint, contactPayload } from '../lib/contact.ts'

// Sends the contact form as JSON and shows the answer. The page's messages ride in the status element's data attributes
// (sending, sent, invalid, busy, unavailable), and `data-state`
// (sending, sent, failed) colors it, so this file holds no visible string. Without it the form posts as a plain form.
const form = document.querySelector<HTMLFormElement>('[data-contact] form')
const status = document.querySelector<HTMLElement>('[data-contact-status]')
const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]')

const show = (state: 'sending' | 'sent' | 'failed', words: string | undefined) => {
  if (!status) return
  status.dataset.state = state
  status.textContent = words ?? ''
}

if (form && status && submit) {
  // The browser holds back a submit with a missing or malformed field: no submit event, so the form says it here.
  form.addEventListener('invalid', () => show('failed', status.dataset.invalid), true)

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    submit.disabled = true
    show('sending', status.dataset.sending)
    let code: number | undefined
    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(contactPayload(new FormData(form))),
      })
      code = response.status
    } catch {
      code = undefined
    }
    const answer = answerFor(code)
    show(answer === 'sent' ? 'sent' : 'failed', status.dataset[answer])
    if (answer === 'sent') form.reset()
    else submit.disabled = false
  })
}
