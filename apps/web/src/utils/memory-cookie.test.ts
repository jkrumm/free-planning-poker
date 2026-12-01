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
    if (!value.endsWith('max-age=0')) {
      jar.push(value);
      return;
    }
    const name = value.split('=', 1)[0];
    const left = jar.filter((c) => c.split('=', 1)[0] !== name);
    jar.splice(0, jar.length, ...left);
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

const install = (...before: string[]): Document => {
  jar.splice(0, jar.length, ...before);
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

  test('expires the one an earlier build left in the browser', () => {
    const doc = install('__rum_sid=stale; path=/', 'other=1; path=/');

    expect(jar).toEqual(['other=1; path=/']);
    expect(doc.cookie).toBe('other=1');
  });
});
