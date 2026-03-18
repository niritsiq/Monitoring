type Props = {
    sentiment: "Positive" | "Negative" | "Mixed";
};

export function SentimentBadge({ sentiment }: Props) {
    const classes =
        sentiment === "Positive"
            ? "bg-green-100 text-green-800"
            : sentiment === "Negative"
                ? "bg-red-100 text-red-800"
                : "bg-amber-100 text-amber-800";

    return <span className={`rounded-full px-2 py-1 text-xs font-semibold ${classes}`}>{sentiment}</span>;
}
