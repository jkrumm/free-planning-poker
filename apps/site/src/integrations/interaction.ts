/**
 * Registers `client:interaction` (interaction.client.ts): an island that hydrates on the first pointer, focus or touch
 * that reaches it, so a still frame in the HTML costs no JavaScript until a visitor asks it to move.
 */
import type { AstroIntegration } from 'astro'

export function interactionDirective(): AstroIntegration {
  return {
    name: 'fpp-interaction-directive',
    hooks: {
      'astro:config:setup': ({ addClientDirective }) => {
        addClientDirective({
          name: 'interaction',
          entrypoint: './src/integrations/interaction.client.ts',
        })
      },
    },
  }
}
