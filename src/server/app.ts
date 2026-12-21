import { Hono } from "hono";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { connectDB } from "./db";
import { requireAuth, type AppEnv } from "./lib/auth";
import { HttpError } from "./lib/http";

import auth from "./routes/auth";
import properties from "./routes/properties";
import tenants from "./routes/tenants";
import ledger from "./routes/ledger";
import finance from "./routes/finance";
import crm from "./routes/crm";
import publicRoutes from "./routes/public";
import ai from "./routes/ai";
import cron from "./routes/cron";

/** Routes reachable without a session. Everything else requires login (default deny). */
const PUBLIC_PATHS = [
  /^\/api\/health$/,
  /^\/api\/auth\/(login|signup|signup\/verify|password\/forgot|password\/verify-otp)$/,
  /^\/api\/logout$/,
  /^\/api\/public(\/.*)?$/,
  /^\/api\/cron\/.*$/,
];

const app = new Hono<AppEnv>().basePath("/api");

app.use("*", async (_c, next) => {
  await connectDB();
  await next();
});

app.use("*", async (c, next) => {
  if (PUBLIC_PATHS.some((re) => re.test(c.req.path))) return next();
  return requireAuth(c, next);
});

app.get("/health", (c) => c.json({ ok: true, db: mongoose.connection.readyState === 1 }));

app.route("/", auth);
app.route("/", properties);
app.route("/", tenants);
app.route("/", ledger);
app.route("/", finance);
app.route("/", crm);
app.route("/", publicRoutes);
app.route("/", ai);
app.route("/", cron);

const fail = (status: number, message: string) => ({ statusCode: status, success: false, message, code: status, data: null });

app.notFound((c) => c.json(fail(404, `Route not found: ${c.req.method} ${c.req.path}`), 404));

app.onError((err, c) => {
  if (err instanceof HttpError) return c.json(fail(err.status, err.message), err.status);
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    const field = issue?.path.join(".");
    return c.json(fail(400, field ? `${field}: ${issue.message}` : issue?.message ?? "Invalid input"), 400);
  }
  if (err instanceof mongoose.Error.CastError) return c.json(fail(400, `Invalid ${err.path}`), 400);
  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    return c.json(fail(400, first?.message ?? "Invalid input"), 400);
  }
  if ((err as { code?: number }).code === 11000) {
    const key = Object.keys((err as { keyValue?: object }).keyValue ?? {})[0] ?? "value";
    return c.json(fail(409, `A record with this ${key} already exists`), 409);
  }
  console.error(`[api] ${c.req.method} ${c.req.path}`, err);
  return c.json(fail(500, "Something went wrong on the server"), 500);
});

export default app;
