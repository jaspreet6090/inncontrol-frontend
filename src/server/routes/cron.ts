import { timingSafeEqual } from "node:crypto";
import { Hono, type Context } from "hono";
import type { AppEnv } from "../lib/auth";
import { badRequest, ok, unauthorized } from "../lib/http";
import { parseDay, todayDay } from "../services/balance";
import { pendingDays, runDailyCron } from "../services/ledger-cron";

/**
 * Scheduled jobs (no user session). Vercel Cron calls GET /api/cron/daily and sends
 * `Authorization: Bearer $CRON_SECRET` when CRON_SECRET is set in the project.
 */
const r = new Hono<AppEnv>();

const isProduction = () => process.env.NODE_ENV === "production";

function authorize(c: Context) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    if (isProduction()) throw unauthorized("CRON_SECRET is not configured");
    return;
  }
  const given = Buffer.from(c.req.header("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw unauthorized("Invalid cron secret");
}

/**
 * GET /cron/daily — bills the rent cycles starting today (and on any day a failed run missed),
 * refreshes cached balances, writes the monthly snapshot. ?dryRun=1 writes nothing.
 * Development only: ?date=YYYY-MM-DD bills just that day, without recording it as billed.
 */
r.get("/cron/daily", async (c) => {
  authorize(c);
  const dateParam = c.req.query("date");
  if (dateParam && isProduction()) throw badRequest("date can only be simulated in development");
  const today = dateParam ? parseDay(dateParam) : todayDay();
  if (!today) throw badRequest("date must be YYYY-MM-DD");
  const dryRun = ["1", "true"].includes(c.req.query("dryRun") ?? "");

  // When simulating a day, balances are also computed as of that day (midday).
  const now = dateParam ? new Date(today.getTime() + 12 * 3_600_000) : new Date();
  const days = dateParam ? [today] : await pendingDays(today);
  const summary = await runDailyCron({ today, days, dryRun, markDone: !dateParam, now });
  return ok(c, summary, dryRun ? "Dry run: nothing was written" : "Daily job finished");
});

export default r;
