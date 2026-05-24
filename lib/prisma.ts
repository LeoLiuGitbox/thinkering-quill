import { PrismaLibSql } from "@prisma/adapter-libsql";
// @ts-ignore — Prisma 7 generated client
import { PrismaClient } from "../app/generated/prisma/client";
import { getLibSqlConfig } from "./databaseConfig";

const globalForPrisma = globalThis as unknown as {
  prisma: InstanceType<typeof PrismaClient> | undefined;
};

function createPrismaClient() {
  const adapter = new PrismaLibSql(getLibSqlConfig());
  return new PrismaClient({ adapter } as never);
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
