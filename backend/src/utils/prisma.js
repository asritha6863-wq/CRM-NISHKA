import { PrismaClient } from '@prisma/client';
import { runtimeUrl } from './dbUrl.js';

const url = runtimeUrl();

// Singleton pattern to avoid multiple PrismaClient instances in dev
const prisma = url ? new PrismaClient({ datasources: { db: { url } } }) : new PrismaClient();

export default prisma;
