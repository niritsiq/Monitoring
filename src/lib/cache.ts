import { prisma } from "@/lib/db";

export const PRICE_CACHE_TTL_MS = 60 * 60 * 1000;
export const NEWS_AI_TTL_MS = 2 * 60 * 60 * 1000;

export async function getCachedPayload<T>(key: string, ttlMs: number): Promise<T | null> {
    const item = await prisma.newsAiCache.findUnique({ where: { key } });
    if (!item) return null;

    const age = Date.now() - item.lastUpdated.getTime();
    if (age > ttlMs) return null;

    return item.payload as T;
}

export async function setCachedPayload<T>(key: string, payload: T): Promise<void> {
    await prisma.newsAiCache.upsert({
        where: { key },
        create: { key, payload: payload as object },
        update: { payload: payload as object, lastUpdated: new Date() }
    });
}
