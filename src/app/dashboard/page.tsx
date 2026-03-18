import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildUserPortfolioSnapshot } from "@/lib/portfolio";
import { AddHoldingForm } from "@/components/add-holding-form";
import { HoldingTable } from "@/components/holding-table";
import { PortfolioPie } from "@/components/portfolio-pie";
import { InvestorProfileForm } from "@/components/investor-profile-form";
import { NarrativeCard } from "@/components/narrative-card";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) redirect("/");

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { profile: true }
    });

    if (!user) redirect("/");

    const snapshot = await buildUserPortfolioSnapshot(user.id);

    return (
        <div className="space-y-8">
            <section className="grid gap-4 md:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase text-slate-500">Account Balance</p>
                    <p className="text-2xl font-bold">${snapshot.totalValue.toFixed(2)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase text-slate-500">Total Gain/Loss</p>
                    <p className={`text-2xl font-bold ${snapshot.totalGainLoss >= 0 ? "text-green-700" : "text-red-700"}`}>
                        ${snapshot.totalGainLoss.toFixed(2)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase text-slate-500">24h Account Change</p>
                    <p className={`text-2xl font-bold ${snapshot.dayChangePct >= 0 ? "text-green-700" : "text-red-700"}`}>
                        {snapshot.dayChangePct.toFixed(2)}%
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase text-slate-500">Holdings</p>
                    <p className="text-2xl font-bold">{snapshot.holdings.length}</p>
                </div>
            </section>

            <section className="space-y-2">
                <h2 className="text-xl font-semibold">Investor Profile</h2>
                <InvestorProfileForm
                    defaultRisk={user.profile?.riskAppetite}
                    defaultStrategy={user.profile?.strategy}
                    defaultInterests={Array.isArray(user.profile?.interests) ? user.profile?.interests.join(", ") : ""}
                />
            </section>

            <section className="space-y-2">
                <h2 className="text-xl font-semibold">Portfolio Tracker</h2>
                <AddHoldingForm />
            </section>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold">Live Dashboard</h2>
                <PortfolioPie data={snapshot.holdings.map((h) => ({ symbol: h.symbol, marketValue: h.marketValue }))} />
                <HoldingTable holdings={snapshot.holdings} />
            </section>

            <section className="space-y-2">
                <h2 className="text-xl font-semibold">Why This Moved</h2>
                <div className="grid gap-3 md:grid-cols-2">
                    {snapshot.holdings.map((h) => (
                        <NarrativeCard key={h.id} symbol={h.symbol} text={h.narrative} />
                    ))}
                </div>
            </section>
        </div>
    );
}
