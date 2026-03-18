import { getCachedPayload, NEWS_AI_TTL_MS, setCachedPayload } from "@/lib/cache";

export type NewsHeadline = {
    title: string;
    source: string;
    date?: string;
    link?: string;
};

type SerpApiResponse = {
    news_results?: Array<{
        title?: string;
        source?: string;
        date?: string;
        link?: string;
    }>;
};

export async function getHeadlines(symbol: string): Promise<NewsHeadline[]> {
    const key = `news:${symbol.toUpperCase()}`;
    const cached = await getCachedPayload<NewsHeadline[]>(key, NEWS_AI_TTL_MS);
    if (cached) return cached;

    const apiKey = process.env.SERPAPI_API_KEY;
    if (!apiKey) return [];

    const url = new URL("https://serpapi.com/search.json");
    url.searchParams.set("engine", "google_news");
    url.searchParams.set("q", `${symbol} stock`);
    url.searchParams.set("api_key", apiKey);

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
        throw new Error(`SerpApi error: ${res.status}`);
    }

    const data = (await res.json()) as SerpApiResponse;
    const headlines = (data.news_results ?? []).slice(0, 5).map((n) => ({
        title: n.title ?? "",
        source: n.source ?? "Unknown",
        date: n.date,
        link: n.link
    }));

    await setCachedPayload(key, headlines);
    return headlines;
}
