import { PrismaClient } from '@prisma/client';

// Tolerate common paste mistakes in DATABASE_URL (quotes, spaces, a leading "DATABASE_URL=")
const url = (process.env.DATABASE_URL || '')
  .trim()
  .replace(/^DATABASE_URL\s*=\s*/i, '')
  .trim()
  .replace(/^["']+|["']+$/g, '')
  .replace(/\s+/g, '');

// Singleton pattern to avoid multiple PrismaClient instances in dev
const prisma = url ? new PrismaClient({ datasources: { db: { url } } }) : new PrismaClient();

export default prisma;
