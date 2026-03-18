import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getQuote } from "@/lib/finnhub";
import { getHeadlines } from "@/lib/serpapi";
import { scoreSentiment } from "@/lib/sentiment";

export async function GET(request: Request) {
    const auth = request.headers.get("authorization");
    const expected = `Bearer ${process.env.CRON_SECRET}`;
    if (!process.env.CRON_SECRET || auth !== expected) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rules = await prisma.alertRule.findMany({ where: { isEnabled: true } });
    const triggered: Array<{ userId: string; symbol: string; drop: number }> = [];

    for (const rule of rules) {
        const quote = await getQuote(rule.symbol);
        const headlines = await getHeadlines(rule.symbol);
        const sentiment = scoreSentiment(headlines.map((x) => x.title));

        if (quote.changePct <= -Math.abs(rule.dropThresholdPct) && sentiment === "Negative") {
            triggered.push({
                userId: rule.userId,
                symbol: rule.symbol,
                drop: quote.changePct
            });
        }
    }

    const webhook = process.env.ALERT_WEBHOOK_URL;
    if (webhook && triggered.length > 0) {
        await fetch(webhook, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                source: "MarketCopilot AI",
                triggered
            })
        });
    }

    return NextResponse.json({ ok: true, triggeredCount: triggered.length, triggered });
}
