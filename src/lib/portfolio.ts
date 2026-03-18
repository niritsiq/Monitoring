import { getQuote } from "@/lib/finnhub";
import { getHeadlines } from "@/lib/serpapi";
import { scoreSentiment } from "@/lib/sentiment";
import { generateAssetNarrative } from "@/lib/gemini";
import { prisma } from "@/lib/db";

export type HoldingInsight = {
    id: string;
    symbol: string;
    quantity: number;
    averageCost: number;
    currentPrice: number;
    dayChangePct: number;
    marketValue: number;
    costValue: number;
    gainLoss: number;
    sentiment: "Positive" | "Negative" | "Mixed";
    narrative: string;
};

export type PortfolioSnapshot = {
    holdings: HoldingInsight[];
    totalValue: number;
    totalCost: number;
    totalGainLoss: number;
    dayChangePct: number;
};

export async function buildUserPortfolioSnapshot(userId: string): Promise<PortfolioSnapshot> {
    const holdings = await prisma.assetHolding.findMany({
        where: { userId },
        orderBy: { symbol: "asc" }
    });

    const enriched = await Promise.all(
        holdings.map(async (h) => {
            const quote = await getQuote(h.symbol);
            const headlines = await getHeadlines(h.symbol);
            const sentiment = scoreSentiment(headlines.map((x) => x.title));
            const narrative = await generateAssetNarrative({
                symbol: h.symbol,
                price: quote.price,
                changePct: quote.changePct,
                headlines
            });

            const marketValue = quote.price * h.quantity;
            const costValue = h.averageCost * h.quantity;

            return {
                id: h.id,
                symbol: h.symbol,
                quantity: h.quantity,
                averageCost: h.averageCost,
                currentPrice: quote.price,
                dayChangePct: quote.changePct,
                marketValue,
                costValue,
                gainLoss: marketValue - costValue,
                sentiment,
                narrative
            } as HoldingInsight;
        })
    );

    const totalValue = enriched.reduce((acc, h) => acc + h.marketValue, 0);
    const totalCost = enriched.reduce((acc, h) => acc + h.costValue, 0);
    const totalGainLoss = totalValue - totalCost;
    const weightedDayMove =
        totalValue > 0
            ? enriched.reduce((acc, h) => acc + h.dayChangePct * (h.marketValue / totalValue), 0)
            : 0;

    return {
        holdings: enriched,
        totalValue,
        totalCost,
        totalGainLoss,
        dayChangePct: weightedDayMove
    };
}
