import type { Context } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { SignJWT, jwtVerify } from "jose";
import { Types } from "mongoose";
import { Property, User, type UserDoc } from "../models";
import { forbidden, toId, unauthorized } from "./http";

export type AppEnv = { Variables: { user: UserDoc } };

export const AUTH_COOKIE = "token";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET must be set (at least 32 characters)");
  return new TextEncoder().encode(s);
}

export async function signToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(secret());
}

/** Sets the httpOnly session cookie. Same-origin with the frontend, so SameSite=Lax is enough. */
export async function startSession(c: Context, userId: string) {
  const token = await signToken(userId);
  setCookie(c, AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
  return token;
}

export function endSession(c: Context) {
  deleteCookie(c, AUTH_COOKIE, { path: "/" });
}

async function userFromRequest(c: Context): Promise<UserDoc | null> {
  const header = c.req.header("authorization");
  const token = getCookie(c, AUTH_COOKIE) ?? (header?.startsWith("Bearer ") ? header.slice(7) : undefined);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !Types.ObjectId.isValid(payload.sub)) return null;
    const user = await User.findById(payload.sub).lean<UserDoc>();
    if (!user || user.status === "suspended" || user.status === "rejected") return null;
    return user;
  } catch {
    return null;
  }
}

/** Rejects the request with 401 unless a valid session is present; sets c.var.user. */
export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const user = await userFromRequest(c);
  if (!user) throw unauthorized();
  c.set("user", user);
  await next();
});

const sameId = (a: unknown, b: Types.ObjectId) => a != null && String(a) === String(b);

/** Every property this user can open: owned (admin) or assigned (warden). */
export async function accessiblePropertyIds(user: UserDoc): Promise<Types.ObjectId[]> {
  const ids = new Map<string, Types.ObjectId>();
  const add = (id: unknown) => {
    if (id && Types.ObjectId.isValid(String(id))) ids.set(String(id), new Types.ObjectId(String(id)));
  };
  (user.propertyIds ?? []).forEach(add);
  (user.propertyPermissions ?? []).forEach((p) => add(p.propertyId));
  if (user.role === "admin") {
    const owned = await Property.find({ createdBy: user._id }, { _id: 1 }).lean();
    owned.forEach((p) => add(p._id));
  }
  return [...ids.values()];
}

/** Throws 403 unless the user can open this property. Returns the property id as an ObjectId. */
export async function assertPropertyAccess(user: UserDoc, propertyId: unknown) {
  const pid = toId(propertyId, "propertyId");
  if ((user.propertyIds ?? []).some((id) => sameId(id, pid))) return pid;
  if ((user.propertyPermissions ?? []).some((p) => sameId(p.propertyId, pid))) return pid;
  if (user.role === "admin" && (await Property.exists({ _id: pid, createdBy: user._id }))) return pid;
  throw forbidden("You do not have access to this property");
}

/**
 * Reads propertyId from the query string (how the frontend sends it), falling back to the
 * JSON body, and checks access. Use in every property-scoped route.
 */
export async function propertyFromRequest(c: Context<AppEnv>, body?: Record<string, unknown>) {
  const raw = c.req.query("propertyId") || (body?.propertyId as string | undefined);
  return assertPropertyAccess(c.get("user"), raw);
}

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  if (c.get("user").role !== "admin") throw forbidden("Only the property owner can do this");
  await next();
});
