/**
 * What the public host's edge does to an answer before a visitor has it: text goes out compressed. Lighthouse counts the
 * bytes on the wire, so the lab servers send it that way; fonts and pictures are compressed already.
 */
const TEXT = /^(text\/|application\/(javascript|json|manifest\+json|xml)|image\/svg)/

export async function asEdge(request: Request, response: Response): Promise<Response> {
  const headers = new Headers(response.headers)
  // The body below is never the length or the encoding that came in.
  headers.delete('content-length')
  headers.delete('content-encoding')
  const gzip =
    response.body !== null &&
    TEXT.test(headers.get('content-type') ?? '') &&
    (request.headers.get('accept-encoding')?.includes('gzip') ?? false)
  if (!gzip) return new Response(response.body, { status: response.status, headers })
  headers.set('content-encoding', 'gzip')
  return new Response(Bun.gzipSync(await response.bytes()), { status: response.status, headers })
}
