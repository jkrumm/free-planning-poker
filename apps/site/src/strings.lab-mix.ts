import { landing } from './strings.landing.en.ts'

export const labMix = {
  title: 'Free planning poker',
  description: 'The simplest way to estimate with your team. Share a link and play. No sign-up.',
  start: landing.start,
  price: 'Always free',
  demoTitle: 'Try a round',
  demoHint: 'Pick a card, then reveal the votes.',
  demo: landing.demo,
  game: landing.game,
  deal: ['3', '5', '8'],
  features: {
    title: 'What the room does',
    result: {
      title: 'See where estimates differ',
      description: 'Reveal the votes together and see the spread before settling on an estimate.',
    },
    capacity: {
      title: 'Players per room',
      description: 'Unlimited rounds and rooms.',
      figure: { value: '30' },
    },
    decks: {
      title: 'Pick your deck',
      description: 'Use Fibonacci, T-shirt sizes, powers of two, or your own cards.',
    },
    topics: {
      title: 'Bring your topics',
      description: 'Paste a list of tickets or drop in a CSV from your tracker.',
    },
    summary: {
      title: 'Take the results with you',
      description: 'Copy the summary as Markdown or export it as CSV.',
    },
    spectators: {
      title: 'Spectator seats',
      description: 'Run the round or follow along without casting a vote.',
    },
  },
}
