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
    // The Insights panel (features/insights): the line of rounds per session and the bars of the cards that won.
    insights: {
      rounds: { light: '#2871c7', dark: '#5190f7' },
      wins: { light: '#1f7a63', dark: '#4cc3a3' },
    },
  },
} as const
