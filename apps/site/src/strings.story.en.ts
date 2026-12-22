// The words of /how-it-is-built (pages/how-it-is-built.astro, components/story). English only: its readers read the code, which is
// English, and scripts/translation-status.ts says so. A number is a {name} filled from data/story.ts, never typed here; a
// sentence takes the marks of lib/inline-markup.ts.
export const story = {
  title: 'How it is built',
  description:
    'One vote from click to reveal while the network fails and the server is replaced. With the real rules and the room simulator to run in your browser.',
  heading: 'How it is built',
  lead: 'In {swaps:word} load tests we replaced the server in the middle of a round. Simulated players had {votes} votes confirmed, and every one was on the table at the reveal. This page follows one vote.',
  figures: [
    { figure: 'votes', label: 'votes confirmed' },
    { figure: 'swaps', label: 'servers replaced mid-round' },
    { figure: 'missing', label: 'votes missing' },
  ],
  source: 'Source:',
  journey: {
    label: 'The way of one vote',
    card: '8',
    stops: [
      { title: 'You pick an 8', text: 'Your browser sends it once, under an id of its own.' },
      { title: 'The server keeps it', text: 'The others learn that you voted.' },
      {
        title: 'A new server takes over',
        text: 'It reads the room from the database, your 8 included.',
      },
      { title: 'All cards turn', text: 'Now everybody receives the 8.' },
    ],
    server: 'Server',
    old: 'Old server',
    next: 'New server',
  },
  receive: {
    id: 'what-the-others-receive',
    heading: 'What the others receive',
    text: [
      'A card that is only covered on the screen can still be read in the browser’s network tab. So the server keeps your card and sends the others an empty field.',
      'One line decides it. It runs here as it runs on the server: pick a card and compare the two messages.',
    ],
    hand: 'Your card',
    you: 'You',
    other: 'Pål',
    otherCard: '5',
    card: '8',
    yours: 'Sent to you',
    theirs: 'Sent to Pål',
    waiting: 'Pål has voted. Pick a card.',
    hidden: 'Pål’s browser knows that you voted. It holds no {card}.',
    revealed: 'After the reveal both browsers hold the same message.',
    faceDown: 'face down',
    turn: 'Turn the cards',
    again: 'New round',
  },
  rules: {
    id: 'three-functions',
    heading: 'Three functions',
    text: [
      'Every rule of a room is in three functions. They get all they need as arguments, the time and new ids too, and return a value.',
      'The same input always gives the same room. That is why a whole session can be replayed from one number.',
    ],
    machine: [
      {
        name: 'decide',
        takes: ['the room', 'a command', 'the time'],
        gives: ['events', 'or a refusal'],
      },
      { name: 'evolve', takes: ['the room', 'one event'], gives: ['the new room'] },
      { name: 'project', takes: ['the room', 'one seat'], gives: ['what that seat may see'] },
    ],
    takes: 'takes',
    gives: 'returns',
    forbidden: 'A test reads their source and fails if one of these appears',
  },
  simulator: {
    id: 'break-it-yourself',
    heading: 'Break it yourself',
    text: [
      'The repository holds a simulator for whole rooms. Bots vote, change their minds and fall asleep on a phone. The network between them loses messages, doubles them and mixes up their order. In some sessions the server is replaced.',
      'After every step it checks the rules, for example that every confirmed vote is in the reveal. A session is one number, and {nightly} of them run every night.',
    ],
    number: 'Session number',
    invalid: 'A whole number up to 4294967295.',
    run: 'Run',
    next: 'Next session',
    bug: 'Planted bug',
    hundred: 'Run a hundred',
    failed: 'The simulator did not load. Check your connection and try again.',
    drawing:
      'Session {seed}: {people} people, {votes} votes, {reveals} reveals. The network lost {lost} messages, doubled {doubled} and cut {cut} connections. The server was replaced {swaps}.',
    times: { 0: 'zero times', 1: 'once' },
    legend: {
      voted: 'Vote',
      lost: 'Lost message',
      doubled: 'Doubled message',
      cut: 'Cut connection',
      reveal: 'Reveal',
    },
    swap: 'Server replaced',
    broken: 'Rule broken',
    held: 'Every rule held',
    heldText: '{votes} votes in {reveals} reveals, {lost} messages lost, {doubled} doubled.',
    brokenTitle: 'Rule broken at step {step}',
    brokenText: 'A vote counts only for the round it names.',
    checker: 'The check said: {message}',
    steps: '{steps} steps',
    hash: 'hash {hash}',
    command: 'The same session in the repository:',
    grid: 'A hundred sessions, from {from} to {to}',
    gridIdle: 'A hundred sessions at once: each square is one.',
    gridHeld: '{count} of 100 kept every rule.',
    gridBroken: '{count} of 100 broke a rule.',
    gridSteps: '{steps} steps checked in {seconds} s on your device.',
    cell: {
      ok: 'Session {seed}: held',
      broken: 'Session {seed}: rule broken',
      idle: 'Session {seed}: not run',
    },
    notes: [
      {
        title: 'The planted bug',
        text: 'The switch turns off one check: that a vote names the round that is open. A vote that arrives late then counts in the next round.',
      },
      {
        title: 'A real one',
        text: 'Session {found} failed without any help. A vote arrived twice, the room had cleared it in between, and its sender’s own screen kept a card the server no longer held. The session is a test now.',
      },
    ],
  },
  swap: {
    id: 'replacing-the-server',
    heading: 'Replacing the server',
    text: 'Every new version replaces the server while people play. For a few seconds two servers run, and the database says which one owns a room.',
    steps: [
      {
        title: 'One server owns the room',
        text: 'The room’s record names its owner and counts how often it changed. Here the count is 7.',
      },
      { title: 'The new server starts', text: 'It answers health checks and owns nothing yet.' },
      {
        title: 'The old one lets go',
        text: 'It closes its connections and writes the room a last time, hidden cards included.',
      },
      {
        title: 'The new one takes the room',
        text: 'The first browser that returns makes it claim the record. The count goes to 8. Every browser shows the secret of its seat and finds its card again.',
      },
      {
        title: 'A late write is refused',
        text: 'Should the old server still write, it says 7 and the record says 8. The database changes nothing.',
      },
    ],
    picture: {
      browsers: 'Five browsers',
      old: 'Old server',
      next: 'New server',
      record: 'Room record',
      owner: 'Owner',
      count: 'Count',
      nobody: 'nobody',
      oldShort: 'old',
      nextShort: 'new',
      cards: 'Cards',
      oldStates: ['runs the room', 'runs the room', 'saves, then closes', 'stops', 'writes with 7'],
      nextStates: ['', 'ready', 'ready', 'runs the room', 'runs the room'],
      refused: '7 is not 8: nothing written',
    },
    end: 'In the load tests a seat waited a median of {waitFrom} to {waitTo} seconds.',
  },
  measured: {
    id: 'the-websocket-bake-off',
    heading: 'The WebSocket bake-off',
    text: [
      'We built the connection three times and gave each version the same test: {burst} seats vote at the same moment. A bar is the time after which 99 of 100 votes and reveals had reached their whole room.',
      'Bun’s own handler won. Elysia came close enough for {pairedRuns} more runs in pairs, and Bun was faster in {pairedWins}. The next commit deleted the other two.',
    ],
    label: '99 of 100 delivered after',
    unit: '{ms} ms',
    rows: [
      { name: 'Bun', note: 'kept', figure: 'bun' },
      { name: 'Elysia 2', note: 'deleted', figure: 'elysia' },
      { name: 'Effect 4', note: 'deleted', figure: 'effect' },
    ],
    caption: 'Median of {bakeRuns} runs on a busy machine. Shorter is better.',
  },
  limits: {
    id: 'what-it-cannot-do',
    heading: 'What it cannot do',
    items: [
      {
        mark: '1',
        unit: 'process',
        text: 'All rooms run in one server process. A second one only takes over from it.',
      },
      {
        mark: '{fullRoom}',
        unit: 'ms',
        text: 'In full rooms of {fullRoomSeats}, 99 of 100 messages arrived within this time. Our limit is {limit}, so little room is left.',
      },
      {
        mark: '{missed}',
        unit: 'ms',
        text: 'One of the {swaps:word} server swaps missed that limit. We never found out why. Two repeats stayed under it.',
      },
      {
        mark: '{unsaved}',
        unit: 'ms',
        text: 'A server that crashes cannot save first and may lose this much. The browser that cast a lost vote sends it again.',
      },
      {
        mark: '0',
        unit: 'tests in production',
        text: 'All of this was measured on a virtual machine that other work shared. {spoiled:Word} runs were spoiled by that work and repeated.',
      },
    ],
  },
  who: {
    id: 'who-writes-it',
    heading: 'Who writes it',
    text: 'AI coding agents write much of the code. A change starts with a test that fails, and it is merged when every check passes. Johannes Krumm sets the direction and has the last word on how it looks and reads.',
    links: [
      { text: 'About the project', href: '/about' },
      { text: 'Run it yourself', href: '/self-hosting' },
      { text: 'The rules the agents follow', source: 'agents' },
    ],
    start: 'Try it with your team: one link, no account.',
  },
} as const

export type StoryWords = typeof story
