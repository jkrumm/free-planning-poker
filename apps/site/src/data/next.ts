// What is next, for a visitor, in three groups without dates, each in the order docs/v9/PLAN.md "After launch" gives
// it, except that the installable app sits in Later after asynchronous rounds. Left out on purpose: the smoke round against production (an operator's monitor, not a feature), the Search Console
// and Bing figures (the site's own search data, not a room feature) and the Elysia and Drizzle upgrades (dependencies a
// visitor never sees).

/**
 * The version the pending lead (.changes/unreleased/lead.md) announces, for the heading on /roadmap. Cutting it
 * consumes the lead, so the section goes: name the next version with the next lead.
 */
export const coming = '9.0'

export interface NextItem {
  title: string
  summary: string
}

export interface PlanGroup {
  title: string
  items: NextItem[]
}

export const plans = [
  {
    title: 'Next',
    items: [
      {
        title: 'Webhooks with results',
        summary:
          'Send each round result to a webhook, to Slack or Teams, with recipes for Zapier, Make and n8n.',
      },
      {
        title: 'Adding stories from other tools',
        summary: 'A route that fills a room queue, with a token that any player can create.',
      },
      {
        title: 'A Jira app',
        summary: 'The room inside a Jira ticket, with story points written back to the ticket.',
      },
      {
        title: 'Microsoft Teams, Zoom and Google Meet',
        summary: 'A Teams tab, and Zoom and Google Meet when they are asked for.',
      },
    ],
  },
  {
    title: 'Later',
    items: [
      {
        title: 'More ways to vote',
        summary:
          'A confidence vote, then dot voting, then a spinner wheel, each with its own page on the site.',
      },
      {
        title: 'Azure DevOps',
        summary: 'An extension for Azure DevOps.',
      },
      {
        title: 'Asynchronous rounds',
        summary: 'Rounds that people can answer in their own time, not only all at once.',
      },
      {
        title: 'The room as an installable app',
        summary:
          'The room on a phone home screen, for the one voter in fifteen who votes on a phone.',
      },
      {
        title: 'More languages',
        summary:
          'Further languages, chosen by what visitors speak, and guides translated into them.',
      },
    ],
  },
  {
    title: 'Maybe',
    items: [
      {
        title: 'An AI seat',
        summary: 'A seat for an AI participant in a round.',
      },
      {
        title: 'Tracker connections',
        summary:
          'Connections to Linear, GitHub, GitLab and other trackers, held in the browser and used only on demand.',
      },
    ],
  },
] satisfies PlanGroup[]
