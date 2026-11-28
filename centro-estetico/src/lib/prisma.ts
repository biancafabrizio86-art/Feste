import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL non impostata");

  // In produzione (Neon) si usa il driver HTTP serverless; in locale un Postgres normale.
  const adapter = url.includes("neon.tech")
    ? new PrismaNeonHttp(url.replace(/[&?]channel_binding=[^&]*/g, ""), {})
    : new PrismaPg({ connectionString: url });

  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
