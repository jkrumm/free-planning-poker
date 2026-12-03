// What is next, for a visitor, in the order docs/v9/PLAN.md "After launch" gives it. Left out on purpose: the smoke
// round against production (an operator's monitor, not a feature), the Search Console and Bing figures (the site's
// own search data, not a room feature) and the Elysia and Drizzle upgrades (dependencies a visitor never sees).

export interface NextItem {
  title: string
  summary: string
}

export const next = [
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Webhooks with results',
    summary:
      'Send each round result to a webhook, to Slack or Teams, with recipes for Zapier, Make and n8n.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Adding stories from other tools',
    summary: 'A route that fills a room queue, with a token that any player can create.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'A Jira app',
    summary: 'The room inside a Jira ticket, with story points written back to the ticket.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Microsoft Teams, Zoom and Google Meet',
    summary: 'A Teams tab, and Zoom and Google Meet when they are asked for.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'More ways to vote',
    summary:
      'A confidence vote, then dot voting, then a spinner wheel, each with its own page on the site.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Azure DevOps',
    summary: 'An extension for Azure DevOps.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Asynchronous rounds',
    summary: 'Rounds that people can answer in their own time, not only all at once.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'More languages',
    summary: 'Further languages, chosen by what visitors speak, and guides translated into them.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'A silent observer seat',
    summary: 'A seat for someone who follows a round without voting.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'An AI seat',
    summary: 'A seat for an AI participant in a round.',
  },
  {
    // oxlint-disable-next-line basalt/label-literal -- English-only site words, no catalogue to take them from; basalt-ui issue_4457
    title: 'Tracker connections',
    summary:
      'Connections to Linear, GitHub, GitLab and other trackers, held in the browser and used only on demand.',
  },
] satisfies NextItem[]
