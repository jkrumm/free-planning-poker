/// <reference types="astro/client" />

declare namespace Astro {
  // src/integrations/interaction.ts: hydrate on the first pointer, focus or touch.
  interface ClientDirectives {
    'client:interaction'?: boolean
  }
}
