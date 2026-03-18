import "@/app/globals.css";
import { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AuthButtons } from "@/components/auth-buttons";

export const metadata = {
    title: "MarketCopilot AI",
    description: "Personalized financial intelligence copilot"
};

export default async function RootLayout({ children }: { children: ReactNode }) {
    const session = await getServerSession(authOptions);

    return (
        <html lang="en">
            <body>
                <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                    <h1 className="text-xl font-bold">MarketCopilot AI</h1>
                    <AuthButtons isAuthed={Boolean(session?.user)} />
                </header>
                <main className="mx-auto max-w-6xl px-6 pb-16">{children}</main>
            </body>
        </html>
    );
}
