import crypto from "crypto";
import { cookies } from "next/headers";
import { isManagedRuntime, isProductionBuildPhase } from "@/lib/databaseConfig";

export const AUTH_COOKIE_NAME = "tq_session";
export const ADMIN_USERNAME = "leo_admin";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;
const PASSWORD_KEY_LENGTH = 64;

export function isAuthRequired() {
  return isManagedRuntime() && !isProductionBuildPhase();
}

type SessionPayload = {
  profileId: number;
  username: string;
  isAdmin: boolean;
  exp: number;
};

function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function getAuthSecret() {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.TURSO_AUTH_TOKEN ||
    "thinkering-quill-local-auth-secret"
  );
}

function sign(value: string) {
  return crypto.createHmac("sha256", getAuthSecret()).update(value).digest("base64url");
}

function timingSafeEqual(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);
  return aBuffer.length === bBuffer.length && crypto.timingSafeEqual(aBuffer, bBuffer);
}

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("base64url");
  const hash = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, PASSWORD_KEY_LENGTH, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
  return `scrypt:${salt}:${hash.toString("base64url")}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined) {
  if (!storedHash) return false;
  const [scheme, salt, encodedHash] = storedHash.split(":");
  if (scheme !== "scrypt" || !salt || !encodedHash) return false;

  const expected = Buffer.from(encodedHash, "base64url");
  const actual = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, expected.length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });

  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function createSessionToken(payload: Omit<SessionPayload, "exp">) {
  const sessionPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const body = base64UrlEncode(JSON.stringify(sessionPayload));
  return `${body}.${sign(body)}`;
}

export function parseSessionToken(token: string | undefined) {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature || !timingSafeEqual(sign(body), signature)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as SessionPayload;
    if (!payload.profileId || !payload.username || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function setAuthCookie(payload: Omit<SessionPayload, "exp">) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, createSessionToken(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function getAuthSession() {
  const cookieStore = await cookies();
  return parseSessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function requireAdminSession() {
  if (!isAuthRequired()) {
    return { profileId: 0, username: ADMIN_USERNAME, isAdmin: true, exp: Number.MAX_SAFE_INTEGER };
  }

  const session = await getAuthSession();
  if (!session?.isAdmin || session.username !== ADMIN_USERNAME) return null;
  return session;
}

export async function ensureAdminProfile() {
  const { prisma } = await import("@/lib/prisma");

  const existingAdmin = await prisma.profile.findFirst({
    where: { username: ADMIN_USERNAME, isAdmin: true },
  });
  if (existingAdmin) return existingAdmin;

  const bootstrapPassword = process.env.LEO_ADMIN_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD;
  if (!bootstrapPassword) return null;

  const existingUsername = await prisma.profile.findUnique({
    where: { username: ADMIN_USERNAME },
  });

  if (existingUsername) {
    return prisma.profile.update({
      where: { id: existingUsername.id },
      data: {
        passwordHash: await hashPassword(bootstrapPassword),
        isAdmin: true,
      },
    });
  }

  return prisma.profile.create({
    data: {
      username: ADMIN_USERNAME,
      passwordHash: await hashPassword(bootstrapPassword),
      isAdmin: true,
      mageName: "Leo Admin",
      avatarColour: "#B68A3A",
      rank: "Admin",
    },
  });
}

export function normalizeUsername(username: unknown) {
  return typeof username === "string" ? username.trim().toLowerCase() : "";
}

export function isValidPassword(password: unknown) {
  return typeof password === "string" && password.length >= 6 && password.length <= 128;
}
