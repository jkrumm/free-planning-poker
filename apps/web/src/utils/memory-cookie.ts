/**
 * Keeps one cookie in memory: a write to `name` through `document.cookie` never
 * reaches the browser, and reads still return it. For @hyperdx/browser, whose
 * session tracking always writes `__rum_sid` and has no option to stop it, while
 * the privacy policy says this site uses no cookies. The session id so lives as
 * long as the page: a full reload starts a new one.
 *
 * Only the name=value pair is held; expiry attributes are ignored (the SDK
 * checks its session's maximum age itself).
 */
export const keepCookieInMemory = (target: Document, name: string): void => {
  const native = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
  const read = native?.get?.bind(target) as (() => string) | undefined;
  const write = native?.set?.bind(target) as
    ((value: string) => void) | undefined;
  if (!read || !write) return;

  const prefix = `${name}=`;
  let held = '';

  Object.defineProperty(target, 'cookie', {
    configurable: true,
    get: (): string => {
      // A cookie an earlier build wrote may linger until it expires: the held
      // value replaces it.
      const others = read()
        .split('; ')
        .filter((pair) => !held || !pair.startsWith(prefix));
      return [...others, held].filter(Boolean).join('; ');
    },
    set: (value: string) => {
      if (value.startsWith(prefix)) {
        held = value.split(';', 1)[0]!;
        return;
      }
      write(value);
    },
  });
};
