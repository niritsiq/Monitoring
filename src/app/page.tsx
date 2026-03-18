import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function HomePage() {
    const session = await getServerSession(authOptions);

    return (
        <section className="rounded-2xl bg-white/80 p-8 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-semibold uppercase tracking-wider text-tide">Personalized Market Intelligence</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight text-ink md:text-5xl">
                Your AI Copilot for Portfolio Clarity
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-700">
                Track your balance, understand what moved your stocks, and receive a visual morning report with Gemini
                narratives and a static cake chart.
            </p>
            <div className="mt-8">
                <Link
                    href={session?.user ? "/dashboard" : "/api/auth/signin"}
                    className="rounded-lg bg-ink px-5 py-3 font-semibold text-white hover:opacity-90"
                >
                    {session?.user ? "Open Dashboard" : "Start with Google"}
                </Link>
            </div>
        </section>
    );
}
