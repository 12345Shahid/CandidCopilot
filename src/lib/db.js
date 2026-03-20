import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prismaClientSingleton = () => {
  // For Vercel Serverless environment, we need a writable SQLite DB in /tmp.
  // We copy the seeded dev.db from the project root to /tmp/dev.db
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    const tmpDbPath = '/tmp/dev.db';
    const originalDbPath = path.join(process.cwd(), 'prisma', 'dev.db');
    
    // Check if we already copied it to /tmp in this container instance
    if (!fs.existsSync(tmpDbPath)) {
      try {
        if (fs.existsSync(originalDbPath)) {
          fs.copyFileSync(originalDbPath, tmpDbPath);
          console.log('Copied dev.db to /tmp/dev.db for writable SQLite in Vercel');
        } else {
          // Fallback if not found (should be shipped with build)
          const rootDbPath = path.join(process.cwd(), 'dev.db');
          if (fs.existsSync(rootDbPath)) {
            fs.copyFileSync(rootDbPath, tmpDbPath);
            console.log('Copied dev.db to /tmp/dev.db from root');
          }
        }
      } catch (err) {
        console.error('Failed to copy SQLite database:', err);
      }
    }

    return new PrismaClient({
      datasourceUrl: "file:/tmp/dev.db"
    });
  }

  return new PrismaClient();
};

const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
