# Error handling patterns

Examples for the v9 `recordError` facade in `packages/telemetry`. The signature is in `packages/telemetry/src/facade.server.ts`: `recordError(error, at, severity)`, with `at` as `{ component, action }`. The rules (severity tree, what is never captured) are in `docs/v9/ENGINEERING.md`, Code patterns.

## recordError usage

```typescript
// Good: names where the error happened
recordError(error, { component: 'UserProfile', action: 'updateSettings' }, 'high');

// Bad: no `at`; the signature does not compile without it
recordError(error);

// Good: a validation logic bug, not a user mistake
try {
  return value.trim().length > 50;
} catch (error) {
  recordError(error, { component: 'Form', action: 'validate' }, 'low');
}
```

A user mistake (a value too long, a wrong format) or a business conflict is no error: fix the form, do not record it.

There is no `extra` bag. Put the context into the message, or into a `recordEvent` attribute; event and attribute names come from the registry in `packages/telemetry`.
