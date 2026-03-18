import { prisma } from "@/lib/db";
import { PRICE_CACHE_TTL_MS } from "@/lib/cache";

export type Quote = {
    symbol: string;
    price: number;
    changePct: number;
    source: "cache" | "live";
    lastUpdated: string;
};

type FinnhubQuoteResponse = {
    c?: number;
    dp?: number;
};

export async function getQuote(symbol: string): Promise<Quote> {
    const upper = symbol.toUpperCase();
    const cached = await prisma.marketCache.findUnique({ where: { symbol: upper } });

    if (cached && Date.now() - cached.lastUpdated.getTime() <= PRICE_CACHE_TTL_MS) {
        return {
            symbol: upper,
            price: cached.price,
            changePct: cached.change,
            source: "cache",
            lastUpdated: cached.lastUpdated.toISOString()
        };
    }

    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) {
        const fallback = cached ?? { price: 0, change: 0, lastUpdated: new Date() };
        return {
            symbol: upper,
            price: fallback.price,
            changePct: fallback.change,
            source: "cache",
            lastUpdated: fallback.lastUpdated.toISOString()
        };
    }

    const url = new URL("https://finnhub.io/api/v1/quote");
    url.searchParams.set("symbol", upper);
    url.searchParams.set("token", apiKey);

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
        throw new Error(`Finnhub error for ${upper}: ${res.status}`);
    }
    const data = (await res.json()) as FinnhubQuoteResponse;
    const price = Number(data.c ?? 0);
    const changePct = Number(data.dp ?? 0);

    await prisma.marketCache.upsert({
        where: { symbol: upper },
        create: {
            symbol: upper,
            price,
            change: changePct,
            lastUpdated: new Date()
        },
        update: {
            price,
            change: changePct,
            lastUpdated: new Date()
        }
    });

    return {
        symbol: upper,
        price,
        changePct,
        source: "live",
        lastUpdated: new Date().toISOString()
    };
}
