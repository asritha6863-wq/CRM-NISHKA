// Render build: cleans common copy/paste mistakes in DATABASE_URL, then creates the tables and seeds the admin user.
import { execSync } from 'node:child_process';

let url = (process.env.DATABASE_URL || '').trim();
url = url.replace(/^DATABASE_URL\s*=\s*/i, '').trim();   // pasted "DATABASE_URL=..." into the value box
url = url.replace(/^["']+|["']+$/g, '').trim();           // surrounding quotes
url = url.replace(/\s+/g, '');                           // spaces or line breaks inside

// Safe hint for the log: protocol and host only, never the password
const hint = () => {
  if (!url) return '(empty)';
  const m = url.match(/^([a-z]+:\/\/)?(?:[^@]*@)?([^/:?]*)/i);
  return `starts with "${url.slice(0, 13)}", host "${m?.[2] || '?'}", length ${url.length}`;
};
console.log(`DATABASE_URL check: ${hint()}`);

if (!/^postgres(ql)?:\/\//i.test(url)) {
  console.error('\nDATABASE_URL is not a PostgreSQL URL.');
  console.error('Fix: Render > your PostgreSQL database > Connections > copy "Internal Database URL",');
  console.error('then Render > this web service > Environment > set DATABASE_URL to that value (no quotes).\n');
  process.exit(1);
}
if (/localhost|127\.0\.0\.1|username:password|user:password|dpg-xxxx/i.test(url)) {
  console.error('\nDATABASE_URL is still the example value. Paste the real Internal Database URL from your Render database.\n');
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: url };
const run = (cmd) => execSync(cmd, { stdio: 'inherit', env });
run('npx prisma generate');
run('npx prisma db push --skip-generate');
run('node prisma/seed.js');
