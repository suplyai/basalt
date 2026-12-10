/**
 * In-memory limits for the company lookup, so a public endpoint that calls a
 * paid API cannot run up a bill. Per-network limits stop one visitor looping;
 * the hourly cap bounds total spend even if many addresses are used.
 */
const PER_IP_LIMIT = Number(process.env["LOOKUP_PER_IP_LIMIT"] ?? 6);
const PER_IP_WINDOW_MS = 10 * 60 * 1000;
const HOURLY_LIMIT = Number(process.env["LOOKUP_HOURLY_LIMIT"] ?? 150);
const HOUR_MS = 60 * 60 * 1000;

const perIp = new Map<string, number[]>();
let recent: number[] = [];

export type Gate = { ok: true } | { ok: false; retryAfterSeconds: number; reason: "visitor" | "global" };

/** Counts one lookup for this address. `costly` lookups (not served from cache) also count towards the hourly cap. */
export function takeLookup(ip: string, costly: boolean): Gate {
  const now = Date.now();

  const mine = (perIp.get(ip) ?? []).filter((t) => now - t < PER_IP_WINDOW_MS);
  if (mine.length >= PER_IP_LIMIT) {
    return { ok: false, reason: "visitor", retryAfterSeconds: Math.ceil((PER_IP_WINDOW_MS - (now - mine[0]!)) / 1000) };
  }

  if (costly) {
    recent = recent.filter((t) => now - t < HOUR_MS);
    if (recent.length >= HOURLY_LIMIT) {
      return { ok: false, reason: "global", retryAfterSeconds: Math.ceil((HOUR_MS - (now - recent[0]!)) / 1000) };
    }
    recent.push(now);
  }

  mine.push(now);
  perIp.delete(ip);
  perIp.set(ip, mine);
  if (perIp.size > 5000) perIp.delete(perIp.keys().next().value!);
  return { ok: true };
}
