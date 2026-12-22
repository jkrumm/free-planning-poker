// The app's series colors, authored once. Import-free: `basalt-ui tokens:css --extra` reads this file
// and writes `--basalt-<group>-<key>` for each pair (and the typed keys), so a chart takes the pair and
// an HTML mark takes `groupTokens('<group>', tokens.series.<group>).<key>`. This is the one file that
// writes raw color; a pair is `{ light, dark }` (lighter on dark, deeper on light).
//
//   export default {
//     series: {
//       app: {
//         sessions: { light: '#2871c7', dark: '#5190f7' },
//       },
//     },
//   } as const
export default {
  series: {
    // One hue per counted thing, the same on the site and in the room; votes and rounds are both estimates.
    counts: {
      users: { light: '#2871c7', dark: '#5190f7' },
      estimates: { light: '#1f7a63', dark: '#4cc3a3' },
      rooms: { light: '#ca6e00', dark: '#ca864d' },
    },
    // The table's own colours (packages/table, docs/v9/evidence/table-pick.md): felt and rail are the game's; the card
    // face is basalt's inset (light) and raised (dark), the back basalt's brand fill mixed into ink (44 %) or canvas
    // (52 %), the glow basalt's on-brand at 34 % and 22 %, resolved here so the room and the arena draw the same table.
    table: {
      felt: { light: '#2f6b4f', dark: '#1f4a37' },
      rail: { light: '#8a6950', dark: '#5f4838' },
      cardFace: { light: '#ececf0', dark: '#38383b' },
      cardBack: { light: '#334860', dark: '#364f6a' },
      // White on the felt in both schemes: basalt's on-brand turns dark under a higher-contrast dark scheme.
      chalk: { light: '#ffffff', dark: '#ffffff' },
      glow: { light: '#ffffff57', dark: '#ffffff38' },
    },
  },
} as const
