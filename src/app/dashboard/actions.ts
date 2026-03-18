"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

async function getUserId() {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) throw new Error("Unauthorized");

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("User not found");
    return user.id;
}

const holdingSchema = z.object({
    symbol: z.string().min(1).max(10),
    quantity: z.coerce.number().min(0),
    averageCost: z.coerce.number().min(0)
});

export async function upsertHoldingAction(_prev: { message: string }, formData: FormData) {
    try {
        const userId = await getUserId();
        const parsed = holdingSchema.parse({
            symbol: String(formData.get("symbol") ?? "").toUpperCase().trim(),
            quantity: formData.get("quantity"),
            averageCost: formData.get("averageCost")
        });

        await prisma.assetHolding.upsert({
            where: {
                userId_symbol: {
                    userId,
                    symbol: parsed.symbol
                }
            },
            create: {
                userId,
                symbol: parsed.symbol,
                quantity: parsed.quantity,
                averageCost: parsed.averageCost
            },
            update: {
                quantity: parsed.quantity,
                averageCost: parsed.averageCost
            }
        });

        revalidatePath("/dashboard");
        return { message: `Saved ${parsed.symbol}` };
    } catch {
        return { message: "Could not save holding." };
    }
}

export async function updateHoldingAction(formData: FormData) {
    const id = String(formData.get("id") ?? "");
    const quantity = Number(formData.get("quantity") ?? 0);
    const averageCost = Number(formData.get("averageCost") ?? 0);

    await prisma.assetHolding.update({
        where: { id },
        data: { quantity, averageCost }
    });

    revalidatePath("/dashboard");
}

export async function deleteHoldingAction(formData: FormData) {
    const id = String(formData.get("id") ?? "");
    await prisma.assetHolding.delete({ where: { id } });
    revalidatePath("/dashboard");
}

export async function updateProfileAction(_prev: { message: string }, formData: FormData) {
    try {
        const userId = await getUserId();

        const riskAppetite = String(formData.get("riskAppetite") ?? "Moderate");
        const strategy = String(formData.get("strategy") ?? "Growth");
        const interests = String(formData.get("interests") ?? "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean);

        await prisma.userInvestmentProfile.upsert({
            where: { userId },
            create: {
                userId,
                riskAppetite,
                strategy,
                interests
            },
            update: {
                riskAppetite,
                strategy,
                interests
            }
        });

        revalidatePath("/dashboard");
        return { message: "Profile updated." };
    } catch {
        return { message: "Could not update profile." };
    }
}
