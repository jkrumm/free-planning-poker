// `bun run db:migrate`: applies the migrations of apps/api/drizzle to the database in DATABASE_URL, with the migrator
// and the lock the API applies them with at start (`migrateOnStart`).
import { applyMigrations } from '../src/db/client.ts'

const url = process.env['DATABASE_URL']
if (!url) throw new Error('DATABASE_URL is not set (apps/api/.env.tpl has the local value)')

await applyMigrations({ url, migrationsFolder: new URL('../drizzle', import.meta.url).pathname })
console.log('migrations applied')
