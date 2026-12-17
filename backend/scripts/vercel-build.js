// Vercel build step for the backend: generate the Prisma client, then (when a database is connected)
// create the tables and seed the admin user. Without a database the frontend still deploys.
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { directUrl, describe } from '../src/utils/dbUrl.js';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = directUrl();
const run = (cmd, env = process.env) => execSync(cmd, { stdio: 'inherit', cwd: backendDir, env });

console.log(`Database URL: ${describe(url)}`);
run('npx prisma generate');

if (!url) {
  console.warn('\nNo database connected yet. Skipping table setup and seed.');
  console.warn('In Vercel: Storage > Create Database > Neon > connect it to this project, then Redeploy.\n');
  process.exit(0);
}
if (!/^postgres(ql)?:\/\//i.test(url)) {
  console.error('\nThe database URL is not a PostgreSQL URL. Check the DATABASE_URL environment variable.\n');
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: url };
run('npx prisma db push --skip-generate', env);
run('node prisma/seed.js', env);
