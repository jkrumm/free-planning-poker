/// <reference types="astro/client" />

declare namespace Astro {
  // basaltAstro() registers the directive: hydrate on the first pointer, focus or touch.
  interface ClientDirectives {
    'client:interaction'?: boolean
  }
}
