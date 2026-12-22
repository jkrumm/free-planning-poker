// The words the guide's stages show beside its text (components/guide). The text itself, with every heading, table and
// list, is src/content/pillar/guide.md; a language takes the chapters once its guide.md does and a module like this one stands
// beside it (components/guide/chapters.astro reads this one).
export const guide = {
  topic: 'Checkout: pay with a saved card',
  // The team of the story, in seat order from the middle of the near side. Friederike-Charlotte is Friederike on every plate:
  // a small table cuts the whole name.
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: 'The table at each step of the round',
    // What the two ends say once the cards have turned, by the card each picked.
    quotes: [
      {
        name: 'Friederike',
        card: '3',
        text: 'The payment provider keeps the card. We add a button.',
      },
      { name: 'Pål', card: '13', text: 'We store card numbers ourselves, encrypted and audited.' },
    ],
  },
  hidden: {
    legend: 'How the round starts',
    hidden: 'Nobody said a number',
    said: 'Mara said 5',
    hiddenResult: 'From 3 to 13. Two people have something to explain.',
    saidResult: 'From 5 to 8. It looks as if everyone agrees.',
    note: 'An example with made-up votes.',
  },
  wheel: {
    label: 'Median answers after two numbers on the wheel',
    stopped: 'Wheel',
    answer: 'Median answer',
    note: 'Two groups, two numbers on the wheel',
    source: 'Tversky and Kahneman, 1974.',
    // Tversky and Kahneman 1974: the wheel's number and the median answer in percent of the group that saw it.
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: 'Rounds in which everybody picked the same card, by number of voters',
  },
  cards: {
    label: 'How often each Fibonacci card was picked',
    note: 'How often each card was picked, in {votes} votes',
  },
  period: 'Our own rooms, {period}.',
  dates: {
    label: 'Points left after each sprint, at the slowest and the fastest recent speed',
    left: '{points} points left',
    fast: '{points} a sprint',
    slow: '{points} a sprint',
    sprint: 'Sprint {number}',
    range: 'Done in sprint {from} or {to}',
    note: 'An example.',
    // The example: the points left, and what the slowest and the fastest recent sprint finished.
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: 'Planning poker, first session',
    box: '☐',
    copy: 'Copy the sheet',
    copied: 'Copied',
  },
  start: {
    title: 'Your room',
    text: 'Open one and paste its link into the same invitation.',
  },
  questions: 'Questions',
} as const

export type GuideWords = typeof guide
