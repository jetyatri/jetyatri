import { prisma } from "@/lib/prisma";

const DAY = 86_400_000;

// Caches results for 24h (failures for 1h) and stops calling once the free quota is used.
// If the database is unavailable, no paid call is made.
export async function cachedCall<T>(provider: string, key: string, maxCalls: number, load: () => Promise<T>): Promise<T | null> {
  const cacheKey = `${provider}:${key}`;
  let stale: T | null = null;
  try {
    const hit = await prisma.apiCache.findUnique({ where: { cacheKey } });
    if (hit && hit.expiresAt > new Date()) return (hit.payload as { value: T | null }).value;
    stale = hit ? (hit.payload as { value: T | null }).value : null;
    const quota = `quota-${provider}`;
    if ((await prisma.apiCache.count({ where: { provider: quota } })) >= maxCalls) return stale;
    await prisma.apiCache.create({ data: { cacheKey: `${quota}:${crypto.randomUUID()}`, provider: quota, payload: {}, expiresAt: new Date("2100-01-01") } });
    let value: T | null = null;
    let fresh = false;
    try {
      value = await load();
      fresh = true;
    } catch (err) {
      console.warn(`${provider} request failed:`, (err as Error).message);
    }
    value = value ?? stale;
    const data = { provider, payload: { value } as object, expiresAt: new Date(Date.now() + (fresh ? DAY : DAY / 24)) };
    await prisma.apiCache.upsert({ where: { cacheKey }, create: { cacheKey, ...data }, update: data });
    return value;
  } catch (err) {
    console.warn(`${provider} cache unavailable:`, (err as Error).message);
    return null;
  }
}

export const isoInDays = (days: number) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

export async function getJson(url: string, headers?: Record<string, string>): Promise<any> {
  const res = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
