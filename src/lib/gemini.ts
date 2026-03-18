import { GoogleGenerativeAI } from "@google/generative-ai";
import { getCachedPayload, NEWS_AI_TTL_MS, setCachedPayload } from "@/lib/cache";
import { NewsHeadline } from "@/lib/serpapi";

type AssetNarrativeInput = {
    symbol: string;
    price: number;
    changePct: number;
    headlines: NewsHeadline[];
};

type PortfolioNarrativeInput = {
    userName?: string | null;
    totalValue: number;
    totalCost: number;
    dayChangePct: number;
    topContributors: Array<{ symbol: string; weightPct: number; dayChangePct: number }>;
};

function getGeminiModel() {
    const key = process.env.GOOGLE_GEMINI_API_KEY;
    if (!key) return null;

    const client = new GoogleGenerativeAI(key);
    return client.getGenerativeModel({ model: "gemini-2.5-flash" });
}

export async function generateAssetNarrative(input: AssetNarrativeInput): Promise<string> {
    const cacheKey = `ai:asset:${input.symbol.toUpperCase()}`;
    const cached = await getCachedPayload<string>(cacheKey, NEWS_AI_TTL_MS);
    if (cached) return cached;

    const model = getGeminiModel();
    if (!model) {
        return "Gemini key not configured. Add GOOGLE_GEMINI_API_KEY to enable AI market narratives.";
    }

    const headlinesText = input.headlines
        .map((h, idx) => `${idx + 1}. ${h.title} (${h.source})`)
        .join("\n");

    const prompt = [
        "You are MarketCopilot AI, writing concise retail-investor explanations.",
        `Symbol: ${input.symbol}`,
        `Current price: ${input.price.toFixed(2)}`,
        `24h change: ${input.changePct.toFixed(2)}%`,
        "Headlines:",
        headlinesText || "No fresh headlines.",
        "Write a 2-3 sentence explanation of why the stock moved today. Keep it factual and avoid investment advice."
    ].join("\n");

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    await setCachedPayload(cacheKey, text);
    return text;
}

export async function generatePortfolioNarrative(input: PortfolioNarrativeInput): Promise<string> {
    const cacheKey = `ai:portfolio:${Math.round(input.totalValue)}:${Math.round(input.dayChangePct * 10)}`;
    const cached = await getCachedPayload<string>(cacheKey, NEWS_AI_TTL_MS);
    if (cached) return cached;

    const model = getGeminiModel();
    if (!model) {
        return "Portfolio summary unavailable: add GOOGLE_GEMINI_API_KEY.";
    }

    const contributors = input.topContributors
        .map((c) => `${c.symbol}: ${c.weightPct.toFixed(1)}% weight, ${c.dayChangePct.toFixed(2)}% today`)
        .join("\n");

    const prompt = [
        "You are an account-level portfolio analyst for a retail investor.",
        `Investor: ${input.userName ?? "Investor"}`,
        `Total account value: $${input.totalValue.toFixed(2)}`,
        `Total cost basis: $${input.totalCost.toFixed(2)}`,
        `Estimated 24h account change: ${input.dayChangePct.toFixed(2)}%`,
        "Top weighted holdings:",
        contributors || "None",
        "Write a short morning narrative (3 bullet points) explaining account health and key movers. No investment advice."
    ].join("\n");

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    await setCachedPayload(cacheKey, text);
    return text;
}
