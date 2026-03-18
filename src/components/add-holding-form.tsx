"use client";

import { useFormState, useFormStatus } from "react-dom";
import { upsertHoldingAction } from "@/app/dashboard/actions";

const initial = { message: "" };

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button className="rounded-lg bg-ink px-4 py-2 text-white disabled:opacity-70" disabled={pending}>
            {pending ? "Saving..." : "Add / Update"}
        </button>
    );
}

export function AddHoldingForm() {
    const [state, action] = useFormState(upsertHoldingAction, initial);

    return (
        <form action={action} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-4">
            <input name="symbol" required placeholder="AAPL" className="rounded-md border px-3 py-2" />
            <input
                name="quantity"
                type="number"
                step="0.0001"
                min="0"
                required
                placeholder="Quantity"
                className="rounded-md border px-3 py-2"
            />
            <input
                name="averageCost"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="Avg Cost"
                className="rounded-md border px-3 py-2"
            />
            <SubmitButton />
            {state.message ? <p className="text-sm text-slate-600 md:col-span-4">{state.message}</p> : null}
        </form>
    );
}
