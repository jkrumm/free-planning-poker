import { expect, test } from 'bun:test'
import { ENV } from '../test/support.ts'
import { parseEnv } from './env.ts'

test('the allowed origins default to local development and are read as a list', () => {
  expect(parseEnv(ENV).origins).toEqual([
    'https://fpp-next.test',
    'http://localhost:7739',
    'http://localhost:7740',
  ])
  expect(
    parseEnv({
      ...ENV,
      ALLOWED_ORIGINS: 'https://free-planning-poker.com, https://beta.free-planning-poker.com',
    }).origins,
  ).toEqual(['https://free-planning-poker.com', 'https://beta.free-planning-poker.com'])
})

test('the room app is served from its build, or from the directory ROOM_APP_DIR names', () => {
  expect(parseEnv(ENV).roomAppDir.endsWith('/apps/room/dist')).toBe(true)
  expect(parseEnv({ ...ENV, ROOM_APP_DIR: ' /srv/room ' }).roomAppDir).toBe('/srv/room')
  expect(parseEnv({ ...ENV, ROOM_APP_DIR: '' }).roomAppDir.endsWith('/apps/room/dist')).toBe(true)
})

test('the migrations are applied from apps/api/drizzle, or from the directory MIGRATIONS_DIR names', () => {
  expect(parseEnv(ENV).migrationsDir.endsWith('/apps/api/drizzle')).toBe(true)
  expect(parseEnv({ ...ENV, MIGRATIONS_DIR: ' /app/drizzle ' }).migrationsDir).toBe('/app/drizzle')
})

test('migrations run on start only where MIGRATE_ON_START is true', () => {
  expect(parseEnv(ENV).migrateOnStart).toBe(false)
  expect(parseEnv({ ...ENV, MIGRATE_ON_START: 'true' }).migrateOnStart).toBe(true)
  expect(parseEnv({ ...ENV, MIGRATE_ON_START: 'yes' }).migrateOnStart).toBe(false)
})

test('the drain lingers only where DRAIN_LINGER_MS says so, and never past its share of the drain', () => {
  expect(parseEnv(ENV).drainLingerMs).toBe(0)
  expect(parseEnv({ ...ENV, DRAIN_LINGER_MS: '7000' }).drainLingerMs).toBe(7000)
  for (const DRAIN_LINGER_MS of ['-1', '1.5', '60000', 'soon'])
    expect(() => parseEnv({ ...ENV, DRAIN_LINGER_MS })).toThrow('DRAIN_LINGER_MS')
})

test('the client address header is read in lower case, and absent by default', () => {
  expect(parseEnv(ENV).clientIpHeader).toBeUndefined()
  expect(parseEnv({ ...ENV, CLIENT_IP_HEADER: 'CF-Connecting-IP' }).clientIpHeader).toBe(
    'cf-connecting-ip',
  )
})

test('an allowed origin with a path or no scheme is refused at startup', () => {
  expect(() => parseEnv({ ...ENV, ALLOWED_ORIGINS: 'https://free-planning-poker.com/' })).toThrow()
  expect(() => parseEnv({ ...ENV, ALLOWED_ORIGINS: 'free-planning-poker.com' })).toThrow()
})

test('the database and the visitor key are required, and a short key is refused', () => {
  expect(parseEnv(ENV).databaseUrl).toBe(ENV.DATABASE_URL)
  expect(() => parseEnv({ VISITOR_KEY: ENV.VISITOR_KEY })).toThrow('DATABASE_URL')
  expect(() => parseEnv({ DATABASE_URL: ENV.DATABASE_URL })).toThrow('VISITOR_KEY')
  expect(() => parseEnv({ ...ENV, VISITOR_KEY: 'short' })).toThrow('VISITOR_KEY')
})

test('the mail gateway and the factory door are on only when both of their variables are set', () => {
  expect(parseEnv(ENV).emailGateway).toBeUndefined()
  expect(parseEnv(ENV).feedbackDoor).toBeUndefined()
  expect(
    parseEnv({ ...ENV, EMAIL_GATEWAY_URL: 'https://gateway.example' }).emailGateway,
  ).toBeUndefined()
  expect(parseEnv({ ...ENV, EMAIL_GATEWAY_SECRET_KEY: 'secret' }).emailGateway).toBeUndefined()
  expect(
    parseEnv({ ...ENV, EMAIL_GATEWAY_URL: ' ', EMAIL_GATEWAY_SECRET_KEY: 'secret' }).emailGateway,
  ).toBeUndefined()
  expect(
    parseEnv({
      ...ENV,
      EMAIL_GATEWAY_URL: 'https://gateway.example/',
      EMAIL_GATEWAY_SECRET_KEY: 'secret',
      FACTORY_FEEDBACK_URL: 'https://door.example:8796/feedback/free-planning-poker',
      FACTORY_FEEDBACK_TOKEN: 'token',
    }),
  ).toMatchObject({
    emailGateway: { url: 'https://gateway.example', secret: 'secret' },
    feedbackDoor: {
      url: 'https://door.example:8796/feedback/free-planning-poker',
      secret: 'token',
    },
  })
})

test('the traffic job is off without the Umami read key', () => {
  const named = { ...ENV, UMAMI_URL: 'umami.example', UMAMI_WEBSITE_ID: 'website' }
  expect(parseEnv(named).umami).toBeUndefined()
  expect(parseEnv({ ...named, UMAMI_API_KEY: 'key' }).umami).toEqual({
    url: 'https://umami.example',
    apiKey: 'key',
    websiteId: 'website',
  })
})

test('an upstream URL that is no http(s) URL is refused at startup', () => {
  expect(() =>
    parseEnv({ ...ENV, EMAIL_GATEWAY_URL: 'gateway.example', EMAIL_GATEWAY_SECRET_KEY: 'secret' }),
  ).toThrow('EMAIL_GATEWAY_URL')
  expect(() =>
    parseEnv({
      ...ENV,
      FACTORY_FEEDBACK_URL: 'ftp://door.example',
      FACTORY_FEEDBACK_TOKEN: 'token',
    }),
  ).toThrow('FACTORY_FEEDBACK_URL')
})

test('telemetry is exported only where a collector is named, and the environment is prod or dev', () => {
  expect(parseEnv(ENV).otlpEndpoint).toBeUndefined()
  expect(parseEnv({ ...ENV, OTEL_EXPORTER_OTLP_ENDPOINT: ' ' }).otlpEndpoint).toBeUndefined()
  expect(
    parseEnv({ ...ENV, OTEL_EXPORTER_OTLP_ENDPOINT: 'http://collector:4318' }).otlpEndpoint,
  ).toBe('http://collector:4318')
  expect(parseEnv(ENV).environment).toBe('dev')
  expect(parseEnv({ ...ENV, NODE_ENV: 'staging' }).environment).toBe('dev')
  expect(parseEnv({ ...ENV, NODE_ENV: 'production' }).environment).toBe('prod')
})
