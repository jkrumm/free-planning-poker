import { describe, expect, test } from 'bun:test';

import { ignoreExtensionErrors, isExtensionError } from './extension-errors';

const EXTENSION_STACK = [
  "TypeError: Cannot read properties of undefined (reading 'M_ID')",
  '    at h (chrome-extension://abcdefgh/executors/200.js:1:761)',
  '    at C (chrome-extension://abcdefgh/executors/200.js:1:1442)',
].join('\n');

const APP_STACK = [
  'TypeError: boom',
  '    at send (https://free-planning-poker.com/_next/static/chunks/app.js:2:10)',
].join('\n');

describe('isExtensionError', () => {
  test('is true when every frame is an extension script', () => {
    expect(isExtensionError({ stack: EXTENSION_STACK })).toBe(true);
    expect(isExtensionError({ stack: 'f@moz-extension://id/a.js:1:2' })).toBe(
      true,
    );
    expect(
      isExtensionError({ stack: '@webkit-masked-url://hidden/:1:2' }),
    ).toBe(true);
  });

  test('is false when a frame of the app is in the stack', () => {
    expect(isExtensionError({ stack: APP_STACK })).toBe(false);
    expect(
      isExtensionError({
        stack: `${EXTENSION_STACK}\n${APP_STACK}`,
      }),
    ).toBe(false);
  });

  test('falls back to the script of an error event without a stack', () => {
    expect(isExtensionError(null, 'chrome-extension://id/a.js')).toBe(true);
    expect(isExtensionError(null, 'https://free-planning-poker.com/a.js')).toBe(
      false,
    );
  });

  test('is false when nothing says where the error came from', () => {
    expect(isExtensionError(undefined)).toBe(false);
    expect(isExtensionError('rejected with a string')).toBe(false);
    expect(isExtensionError({ stack: 'Error: chrome-extension' })).toBe(false);
  });
});

describe('ignoreExtensionErrors', () => {
  function recordedAfter(type: string, fields: object): number {
    const target = new EventTarget();
    let recorded = 0;
    ignoreExtensionErrors(target);
    // Stands in for the SDK's listener, which is added later.
    target.addEventListener(type, () => recorded++);
    target.dispatchEvent(Object.assign(new Event(type), fields));
    return recorded;
  }

  test('keeps an extension rejection and error from later listeners', () => {
    const error = { stack: EXTENSION_STACK };
    expect(recordedAfter('unhandledrejection', { reason: error })).toBe(0);
    expect(recordedAfter('error', { error })).toBe(0);
  });

  test("lets the app's own failures through", () => {
    const error = { stack: APP_STACK };
    expect(recordedAfter('unhandledrejection', { reason: error })).toBe(1);
    expect(recordedAfter('error', { error })).toBe(1);
  });
});
