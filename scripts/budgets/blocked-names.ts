/**
 * A content blocker matches an address, and our own file carrying the tracker's name is refused with it: the import
 * that needs it then fails, and with it the room's route (the page says it did not load). No built script is named so.
 */
export const blockedNames = (files: readonly string[]): string[] =>
  files.filter((file) => /umami[^/]*\.js$/i.test(file))
