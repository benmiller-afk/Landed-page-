import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function hashIp(ip: string): Promise<string> {
  const salt = await getOrCreateSetting("ip_hash_salt", () => randomBytes(32).toString("hex"));
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

async function getOrCreateSetting(name: string, create: () => string): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_settings where name = $1", [name]);
  if (existing[0]?.value) return existing[0].value;
  const value = create();
  await sql(
    "insert into app_settings (name, value) values ($1, $2) on conflict (name) do nothing",
    [name, value],
  );
  const stored = await sql<{ value: string }>("select value from app_settings where name = $1", [name]);
  return stored[0]?.value ?? value;
}

export async function tooManyRequests(bucket: string, limit: number, windowMinutes: number): Promise<boolean> {
  await sql("delete from rate_events where created_at < now() - interval '2 days'");
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count from rate_events
     where bucket = $1 and created_at > now() - ($2::text || ' minutes')::interval`,
    [bucket, String(windowMinutes)],
  );
  const count = Number(rows[0]?.count ?? 0);
  if (count >= limit) return true;
  await sql("insert into rate_events (bucket) values ($1)", [bucket]);
  return false;
}

export function sameOriginWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    const originHost = new URL(origin).host;
    const requestHost = new URL(request.url).host;
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export function json(data: unknown, status = 200, cache = "no-store"): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": cache },
  });
}
