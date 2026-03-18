"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

type Item = {
    symbol: string;
    marketValue: number;
};

type Props = {
    data: Item[];
};

const COLORS = ["#1f6f8b", "#f26b38", "#4d7c0f", "#8b5cf6", "#06b6d4", "#f59e0b", "#22c55e"];

export function PortfolioPie({ data }: Props) {
    if (!data.length) return null;

    return (
        <div className="h-72 w-full rounded-xl border border-slate-200 p-2">
            <ResponsiveContainer>
                <PieChart>
                    <Pie data={data} dataKey="marketValue" nameKey="symbol" outerRadius={100}>
                        {data.map((entry, index) => (
                            <Cell key={`${entry.symbol}-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `$${Number(v).toFixed(2)}`} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
