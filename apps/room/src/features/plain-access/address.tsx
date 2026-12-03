import type { View } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'

type Outcome = 'saved' | 'invalid-name' | 'taken' | 'refused' | 'unavailable' | null

/**
 * The room's address and booking a name, over HTTP with the seat's secret. The room's events bring every seat the
 * result; nothing here edits the view.
 */
export function Address(props: { readonly view: View; readonly slug: string }) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug } = props.view.room
  const [booked, setBooked] = useState('')
  const [outcome, setOutcome] = useState<Outcome>(null)

  const book = async (name: string): Promise<Outcome> => {
    const token = env.store.seat.get(props.slug)
    if (token === null) return 'refused'
    try {
      const response = await env.fetch(`${env.origin}/api/rooms/${slug}/name`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ name }),
      })
      if (response.status === 200) return 'saved'
      // 400 is the rule of the value, 422 the route's own length limit: both are the same answer to a person.
      if (response.status === 400 || response.status === 422) return 'invalid-name'
      if (response.status === 409) return 'taken'
      if (response.status === 403 || response.status === 404) return 'refused'
      return 'unavailable'
    } catch {
      return 'unavailable'
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <form
        onSubmit={async (event) => {
          event.preventDefault()
          if (booked.trim() === '') return
          const result = await book(booked.trim())
          setOutcome(result)
          if (result === 'saved') setBooked('')
        }}
      >
        <label>
          {t`Book a name for this room`}
          {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
          <input
            data-testid="book-name"
            value={booked}
            autoComplete="off"
            onChange={(event) => setBooked(event.currentTarget.value)}
          />
        </label>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
        <button type="submit" data-testid="book-name-submit">
          {t`Book name`}
        </button>
      </form>
      <p data-testid="room-address">{t`Address ${slug}`}</p>
      {outcome === null ? null : (
        <output data-testid="access-outcome" data-outcome={outcome}>
          {outcome === 'saved'
            ? t`Saved.`
            : outcome === 'invalid-name'
              ? t`That name is not allowed. Use letters, digits and hyphens.`
              : outcome === 'taken'
                ? t`That name is taken. Try another.`
                : outcome === 'refused'
                  ? t`Only players seated in this room can change this.`
                  : t`The room could not be reached. Try again.`}
        </output>
      )}
    </div>
  )
}
