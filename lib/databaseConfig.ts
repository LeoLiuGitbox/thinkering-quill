import path from "path";

export function getLocalDatabaseUrl() {
  return `file://${path.join(process.cwd(), "prisma/dev.db")}`;
}

export function isManagedRuntime() {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
}

export function isProductionBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export function getDatabaseUrl(options: { allowLocalFallback?: boolean } = {}) {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) return databaseUrl;

  if (options.allowLocalFallback ?? (!isManagedRuntime() || isProductionBuildPhase())) {
    return getLocalDatabaseUrl();
  }

  throw new Error(
    "DATABASE_URL is required in deployed environments. Configure a persistent libSQL/Turso database URL in Vercel.",
  );
}

export function getDatabaseAuthToken() {
  return (
    process.env.TURSO_AUTH_TOKEN?.trim() ||
    process.env.LIBSQL_AUTH_TOKEN?.trim() ||
    process.env.DATABASE_AUTH_TOKEN?.trim() ||
    undefined
  );
}

export function getLibSqlConfig(options: { allowLocalFallback?: boolean } = {}) {
  const url = getDatabaseUrl(options);
  const authToken = getDatabaseAuthToken();
  return authToken ? { url, authToken } : { url };
}
