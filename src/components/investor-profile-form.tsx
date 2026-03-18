"use client";

import { useFormState } from "react-dom";
import { updateProfileAction } from "@/app/dashboard/actions";

const initial = { message: "" };

type Props = {
    defaultRisk?: string;
    defaultStrategy?: string;
    defaultInterests?: string;
};

export function InvestorProfileForm({ defaultRisk, defaultStrategy, defaultInterests }: Props) {
    const [state, action] = useFormState(updateProfileAction, initial);

    return (
        <form action={action} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-4">
            <select
                name="riskAppetite"
                defaultValue={defaultRisk ?? "Moderate"}
                className="rounded-md border px-3 py-2"
            >
                <option>Conservative</option>
                <option>Moderate</option>
                <option>Aggressive</option>
            </select>
            <select
                name="strategy"
                defaultValue={defaultStrategy ?? "Growth"}
                className="rounded-md border px-3 py-2"
            >
                <option>Growth</option>
                <option>Dividend</option>
                <option>Value</option>
                <option>Index</option>
            </select>
            <input
                name="interests"
                defaultValue={defaultInterests ?? "AI, Semiconductors"}
                placeholder="Tech, Energy"
                className="rounded-md border px-3 py-2 md:col-span-2"
            />
            <button className="rounded-lg bg-tide px-4 py-2 font-semibold text-white md:col-span-4">Save Profile</button>
            {state.message ? <p className="text-sm text-slate-600 md:col-span-4">{state.message}</p> : null}
        </form>
    );
}
