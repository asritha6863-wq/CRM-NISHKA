// Database URL helpers. Works with a plain DATABASE_URL (Render, local) and with the variables
// Vercel's Neon / Postgres storage adds (POSTGRES_PRISMA_URL, DATABASE_URL_UNPOOLED, ...).

// Tolerate common paste mistakes: quotes, spaces, a leading "DATABASE_URL="
export function clean(value) {
  return String(value || '')
    .trim()
    .replace(/^DATABASE_URL\s*=\s*/i, '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/\s+/g, '');
}

const first = (...names) => names.map((n) => clean(process.env[n])).find(Boolean) || '';

function withParams(url, params) {
  if (!url) return url;
  const u = new URL(url);
  for (const [k, v] of Object.entries(params)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.toString();
}

/** URL the running app uses. Pooled connections need pgbouncer=true for Prisma. */
export function runtimeUrl() {
  let url = first('POSTGRES_PRISMA_URL', 'DATABASE_URL', 'POSTGRES_URL');
  if (!url) return '';
  if (/-pooler\./.test(url)) url = withParams(url, { pgbouncer: 'true' });
  if (process.env.VERCEL) url = withParams(url, { connection_limit: '1' }); // one connection per serverless instance
  return url;
}

/** Direct (non-pooled) URL for creating tables and seeding. */
export function directUrl() {
  return first('DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING', 'DATABASE_URL', 'POSTGRES_URL', 'POSTGRES_PRISMA_URL');
}

/** Protocol and host only, safe to print in logs */
export function describe(url) {
  if (!url) return '(not set)';
  const m = url.match(/^([a-z]+:\/\/)?(?:[^@]*@)?([^/:?]*)/i);
  return `starts with "${url.slice(0, 13)}", host "${m?.[2] || '?'}"`;
}
