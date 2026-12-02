/// <reference types="bun-types" />
import { describe, expect, test } from 'bun:test';

import {
  UMAMI_PRODUCTION_HOSTNAME,
  buildUmamiScriptProps,
  ignoreUmamiScriptLoadFailure,
  isUmamiScriptLoadFailure,
  umamiBeforeSend,
} from './umami';

describe('buildUmamiScriptProps', () => {
  test('is null unless both public values are set', () => {
    expect(
      buildUmamiScriptProps({ scriptUrl: undefined, websiteId: undefined }),
    ).toBeNull();
    expect(
      buildUmamiScriptProps({
        scriptUrl: 'https://u.test/p.js',
        websiteId: undefined,
      }),
    ).toBeNull();
    expect(
      buildUmamiScriptProps({ scriptUrl: undefined, websiteId: 'abc' }),
    ).toBeNull();
  });

  test('carries the page-view-only attributes when both are set', () => {
    expect(
      buildUmamiScriptProps({
        scriptUrl: 'https://u.test/p.js',
        websiteId: 'abc',
      }),
    ).toEqual({
      src: 'https://u.test/p.js',
      'data-website-id': 'abc',
      'data-domains': UMAMI_PRODUCTION_HOSTNAME,
      'data-exclude-search': 'true',
      'data-before-send': 'fppUmamiBeforeSend',
    });
  });
});

describe('umamiBeforeSend', () => {
  test('rewrites a room path and hides the room name in the title', () => {
    expect(
      umamiBeforeSend('event', {
        url: '/room/abc',
        title: 'abc',
        referrer: '',
        hostname: 'free-planning-poker.com',
      }),
    ).toEqual({
      url: '/room/:slug',
      title: 'Room',
      referrer: '',
      hostname: 'free-planning-poker.com',
    });
  });

  test('rewrites the absolute url Umami sends, and the room title', () => {
    expect(
      umamiBeforeSend('event', {
        url: 'https://free-planning-poker.com/room/abc',
        title: 'Free Planning Poker - abc',
        referrer: '',
      }),
    ).toEqual({
      url: 'https://free-planning-poker.com/room/:slug',
      title: 'Room',
      referrer: '',
    });
  });

  test('rewrites a room referrer, relative or absolute', () => {
    expect(
      umamiBeforeSend('event', { url: '/', referrer: '/room/abc' })?.referrer,
    ).toBe('/room/:slug');
    expect(
      umamiBeforeSend('event', {
        url: '/',
        referrer: 'https://free-planning-poker.com/room/abc',
      })?.referrer,
    ).toBe('https://free-planning-poker.com/room/:slug');
  });

  test('leaves other pages and external referrers alone', () => {
    const payload = {
      url: '/guide',
      title: 'Guide',
      referrer: 'https://example.com/x',
    };
    expect(umamiBeforeSend('event', payload)).toEqual(payload);
  });

  test('drops everything but page views', () => {
    for (const type of ['identify', 'performance', 'error']) {
      expect(umamiBeforeSend(type, { url: '/' })).toBeNull();
    }
  });
});

describe('isUmamiScriptLoadFailure', () => {
  const url = 'https://u.test/p.js';

  test('matches the tracker script, however the address is spelled', () => {
    expect(
      isUmamiScriptLoadFailure(
        { tagName: 'SCRIPT', src: 'https://u.test/p.js' },
        url,
      ),
    ).toBe(true);
    expect(
      isUmamiScriptLoadFailure(
        { tagName: 'SCRIPT', src: 'https://U.test:443/p.js' },
        url,
      ),
    ).toBe(true);
  });

  test('leaves every other failing resource to the error telemetry', () => {
    expect(
      isUmamiScriptLoadFailure(
        { tagName: 'SCRIPT', src: 'https://u.test/other.js' },
        url,
      ),
    ).toBe(false);
    expect(
      isUmamiScriptLoadFailure(
        { tagName: 'IMG', src: 'https://u.test/p.js' },
        url,
      ),
    ).toBe(false);
    expect(isUmamiScriptLoadFailure({ tagName: 'SCRIPT' }, url)).toBe(false);
    expect(isUmamiScriptLoadFailure(null, url)).toBe(false);
  });

  test('matches nothing while the tracker is not configured', () => {
    expect(
      isUmamiScriptLoadFailure(
        { tagName: 'SCRIPT', src: 'https://u.test/p.js' },
        undefined,
      ),
    ).toBe(false);
  });
});

describe('ignoreUmamiScriptLoadFailure', () => {
  // A capturing listener of an element, as the DOM runs it: in order, until one stops the rest.
  const listen = (scriptUrl: string | undefined) => {
    const listeners: ((event: Event) => void)[] = [];
    const root = {
      addEventListener: (_: string, fn: (event: Event) => void) => {
        listeners.push(fn);
      },
    };
    ignoreUmamiScriptLoadFailure(root, scriptUrl);
    const seen: unknown[] = [];
    listeners.push((event) => seen.push(event.target));
    return (target: unknown) => {
      seen.length = 0;
      let stopped = false;
      const event = {
        target,
        stopImmediatePropagation: () => {
          stopped = true;
        },
      } as unknown as Event;
      for (const fn of listeners) {
        if (stopped) break;
        fn(event);
      }
      return seen.length;
    };
  };

  test('hides the tracker failure from a listener added after it', () => {
    const fire = listen('https://u.test/p.js');
    expect(fire({ tagName: 'SCRIPT', src: 'https://u.test/p.js' })).toBe(0);
  });

  test('lets any other failure through', () => {
    const fire = listen('https://u.test/p.js');
    expect(
      fire({
        tagName: 'SCRIPT',
        src: 'https://free-planning-poker.com/_next/x.js',
      }),
    ).toBe(1);
    expect(
      fire({ tagName: 'IMG', src: 'https://free-planning-poker.com/a.png' }),
    ).toBe(1);
  });

  test('registers nothing while the tracker is not configured', () => {
    const fire = listen(undefined);
    expect(fire({ tagName: 'SCRIPT', src: 'https://u.test/p.js' })).toBe(1);
  });
});
