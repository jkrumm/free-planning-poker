// Browser-side OTEL: @hyperdx/browser wraps web SDK +
// Web Vitals + React error boundary attachment, and injects W3C
// traceparent into fetches matching tracePropagationTargets.
// The SDK records window errors and unhandled rejections itself: add no
// recording listener here, it would count every error twice.
import { env } from 'fpp/env';

import HyperDX from '@hyperdx/browser';

import { ignoreExtensionErrors } from 'fpp/utils/extension-errors';
import { keepCookieInMemory } from 'fpp/utils/memory-cookie';
import { ignoreUmamiScriptLoadFailure } from 'fpp/utils/umami';

// fpp doesn't collect PII — users are anonymous nanoid(21) IDs, no auth, no
// email/IP/headers ever attached to spans. Still, `advancedNetworkCapture` is
// off: it records request/response headers and bodies of every network call,
// and spans + console capture carry what debugging needs. Session replay is off:
// it records rendered text, usernames and room names included, which the privacy
// policy (src/pages/imprint.tsx) does not cover. The SDK default is on.
// Enabled in dev too: local ingest hits the self-hosted ClickStack on
// monitoring-net, zero cost.
// Before init: the SDK writes its session cookie while it starts.
keepCookieInMemory(document, '__rum_sid');

// A visitor whose blocker or network refuses Umami's script would count one
// browser error per page load; that is not an app fault. The SDK's resource
// error listener sits on the same element (document.documentElement, capture
// phase, verified in @hyperdx/browser 0.26.0), so this goes first.
ignoreUmamiScriptLoadFailure(
  document.documentElement,
  env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
);

// A visitor's browser extension that throws on a timer is not an app fault
// either. Same ordering rule: these window listeners go before the SDK's.
ignoreExtensionErrors(window);

HyperDX.init({
  apiKey: env.NEXT_PUBLIC_HYPERDX_API_KEY,
  url: env.NEXT_PUBLIC_HYPERDX_URL,
  service: 'free-planning-poker',
  // Groups the three fpp services as one app in HyperDX (parity with the
  // server/analytics resource attribute).
  // Environment is exactly 'prod' | 'dev' (estate telemetry contract).
  otelResourceAttributes: {
    'service.namespace': 'free-planning-poker',
    'service.version': env.NEXT_PUBLIC_APP_VERSION,
    'deployment.environment.name':
      env.NEXT_PUBLIC_NODE_ENV === 'production' ? 'prod' : 'dev',
  },
  tracePropagationTargets: [
    /\/api\/trpc/,
    // Escape regex metacharacters from the runtime URL so e.g. dots only
    // match literal dots, not any character.
    new RegExp(
      env.NEXT_PUBLIC_FPP_SERVER_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    ),
  ],
  consoleCapture: true,
  advancedNetworkCapture: false,
  disableReplay: true,
});
