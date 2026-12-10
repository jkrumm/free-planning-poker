/**
 * Registered for every `bun test` by the `preload` in `bunfig.toml`, so it runs before anything loads react-dom.
 * react-dom's dev build records a performance track for every component render (`performance.measure` with a diff of its
 * props) when `console.timeStamp` exists as it loads. No test reads the tracks, and they cost about a tenth of a
 * component test's CPU. It has to be gone before react-dom loads: removed later, react-dom calls what is no longer there.
 */
Object.assign(console, { timeStamp: undefined })
