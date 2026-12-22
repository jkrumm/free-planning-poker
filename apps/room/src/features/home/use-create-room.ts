import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { inviteLink } from '../access/link.ts'
import { type CreateFailure, createRoom } from './create-room.ts'
import { noteCopied, noteMade } from './created.ts'

/** A refused creation and the name it asked for, so a screen drops the answer once another name is typed. */
export type CreateRefusal = { readonly reason: CreateFailure; readonly name: string | undefined }

/**
 * Creates a room, under a booked name if one is given, copies its invite link where the browser allows it and opens
 * the room. Only ever called by a person's press. The copy follows the answer, which names the link: a browser that
 * wants the write inside the press refuses it, and the room's empty table offers the link instead. Answers with the
 * address of the room it made, `undefined` where it made none.
 */
export function useCreateRoom() {
  const env = useAppEnv()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [failure, setFailure] = useState<CreateRefusal | null>(null)
  const busy = useRef(false)
  // A person who has left the page meanwhile is not pulled into the room.
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
    }
  }, [])

  const create = async (name?: string): Promise<string | undefined> => {
    if (busy.current) return
    busy.current = true
    setCreating(true)
    setFailure(null)
    const result = await createRoom(env, name)
    if (typeof result === 'string') {
      busy.current = false
      setCreating(false)
      setFailure({ reason: result, name })
      return
    }
    noteMade(env, result.slug)
    if (await env.copy(inviteLink(env.origin, result.slug, null))) noteCopied(env, result.slug)
    if (here.current) await navigate({ to: '/room/$slug', params: { slug: result.slug } })
    return result.slug
  }

  return { create, creating, failure }
}
