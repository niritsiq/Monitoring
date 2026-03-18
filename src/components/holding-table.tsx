import { deleteHoldingAction, updateHoldingAction } from "@/app/dashboard/actions";
import { HoldingInsight } from "@/lib/portfolio";
import { SentimentBadge } from "@/components/sentiment-badge";

type Props = {
    holdings: HoldingInsight[];
};

export function HoldingTable({ holdings }: Props) {
    if (!holdings.length) {
        return <p className="rounded-xl border border-dashed border-slate-300 p-6">No holdings yet.</p>;
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left">
                    <tr>
                        <th className="px-3 py-2">Symbol</th>
                        <th className="px-3 py-2">Quantity</th>
                        <th className="px-3 py-2">Avg Cost</th>
                        <th className="px-3 py-2">Price</th>
                        <th className="px-3 py-2">24h</th>
                        <th className="px-3 py-2">Value</th>
                        <th className="px-3 py-2">Gain/Loss</th>
                        <th className="px-3 py-2">Sentiment</th>
                        <th className="px-3 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {holdings.map((h) => (
                        <tr key={h.id} className="border-t border-slate-200 align-top">
                            <td className="px-3 py-3 font-semibold">{h.symbol}</td>
                            <td className="px-3 py-3">{h.quantity.toFixed(4)}</td>
                            <td className="px-3 py-3">${h.averageCost.toFixed(2)}</td>
                            <td className="px-3 py-3">${h.currentPrice.toFixed(2)}</td>
                            <td className={`px-3 py-3 ${h.dayChangePct >= 0 ? "text-green-700" : "text-red-700"}`}>
                                {h.dayChangePct.toFixed(2)}%
                            </td>
                            <td className="px-3 py-3">${h.marketValue.toFixed(2)}</td>
                            <td className={`px-3 py-3 ${h.gainLoss >= 0 ? "text-green-700" : "text-red-700"}`}>
                                ${h.gainLoss.toFixed(2)}
                            </td>
                            <td className="px-3 py-3">
                                <SentimentBadge sentiment={h.sentiment} />
                            </td>
                            <td className="px-3 py-3">
                                <form action={updateHoldingAction} className="mb-2 grid grid-cols-2 gap-2">
                                    <input type="hidden" name="id" value={h.id} />
                                    <input
                                        name="quantity"
                                        defaultValue={h.quantity}
                                        type="number"
                                        step="0.0001"
                                        className="rounded border px-2 py-1"
                                    />
                                    <input
                                        name="averageCost"
                                        defaultValue={h.averageCost}
                                        type="number"
                                        step="0.01"
                                        className="rounded border px-2 py-1"
                                    />
                                    <button className="col-span-2 rounded bg-slate-800 px-2 py-1 text-white">Save</button>
                                </form>
                                <form action={deleteHoldingAction}>
                                    <input type="hidden" name="id" value={h.id} />
                                    <button className="rounded bg-red-600 px-2 py-1 text-white">Delete</button>
                                </form>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
