/// <reference types="bun-types" />
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { keepCookieInMemory } from './memory-cookie';

// A Document with a recording cookie jar; bun has no DOM.
const jar: string[] = [];

class FakeDocument {
  get cookie(): string {
    return jar.map((c) => c.split(';', 1)[0]).join('; ');
  }
  set cookie(value: string) {
    jar.push(value);
  }
}

const globals = globalThis as unknown as { Document?: unknown };
const original = globals.Document;

beforeAll(() => {
  globals.Document = FakeDocument;
});

afterAll(() => {
  globals.Document = original;
});

const install = (): Document => {
  jar.length = 0;
  const doc = new FakeDocument() as unknown as Document;
  keepCookieInMemory(doc, '__rum_sid');
  return doc;
};

describe('keepCookieInMemory', () => {
  test('never writes the held cookie, and still reads it back', () => {
    const doc = install();

    doc.cookie = '__rum_sid=abc; path=/;max-age=900;SameSite=Strict';

    expect(jar).toEqual([]);
    expect(doc.cookie).toBe('__rum_sid=abc');
  });

  test('keeps the latest value only', () => {
    const doc = install();

    doc.cookie = '__rum_sid=abc; path=/';
    doc.cookie = '__rum_sid=def; path=/';

    expect(doc.cookie).toBe('__rum_sid=def');
  });

  test('passes every other cookie through', () => {
    const doc = install();

    doc.cookie = 'other=1; path=/';
    doc.cookie = '__rum_sid=abc; path=/';

    expect(jar).toEqual(['other=1; path=/']);
    expect(doc.cookie).toBe('other=1; __rum_sid=abc');
  });

  test('prefers the held value over one left in the browser', () => {
    const doc = install();
    jar.push('__rum_sid=stale; path=/');
    expect(doc.cookie).toBe('__rum_sid=stale');

    doc.cookie = '__rum_sid=abc; path=/';

    expect(doc.cookie).toBe('__rum_sid=abc');
  });
});
