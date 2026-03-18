import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildUserPortfolioSnapshot } from "@/lib/portfolio";
import { createQuickChartPieUrl } from "@/lib/quickchart";
import { generatePortfolioNarrative } from "@/lib/gemini";
import { sendDailyCopilotEmail } from "@/lib/email";

export async function GET(request: Request) {
    const auth = request.headers.get("authorization");
    const expected = `Bearer ${process.env.CRON_SECRET}`;
    if (!process.env.CRON_SECRET || auth !== expected) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
        include: {
            holdings: true
        }
    });

    let sent = 0;

    for (const user of users) {
        if (!user.email || user.holdings.length === 0) continue;

        const snapshot = await buildUserPortfolioSnapshot(user.id);
        const chartUrl = createQuickChartPieUrl(
            snapshot.holdings.map((h) => ({
                label: h.symbol,
                value: h.marketValue
            }))
        );

        const total = snapshot.totalValue || 1;
        const topContributors = snapshot.holdings
            .sort((a, b) => b.marketValue - a.marketValue)
            .slice(0, 5)
            .map((h) => ({
                symbol: h.symbol,
                weightPct: (h.marketValue / total) * 100,
                dayChangePct: h.dayChangePct
            }));

        const narrative = await generatePortfolioNarrative({
            userName: user.name,
            totalValue: snapshot.totalValue,
            totalCost: snapshot.totalCost,
            dayChangePct: snapshot.dayChangePct,
            topContributors
        });

        await sendDailyCopilotEmail({
            to: user.email,
            userName: user.name,
            totalValue: snapshot.totalValue,
            dayChangePct: snapshot.dayChangePct,
            chartUrl,
            narrative
        });

        sent += 1;
    }

    return NextResponse.json({ ok: true, sent });
}
