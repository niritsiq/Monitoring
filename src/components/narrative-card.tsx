type Props = {
    symbol: string;
    text: string;
};

export function NarrativeCard({ symbol, text }: Props) {
    return (
        <article className="rounded-xl border border-slate-200 p-4">
            <h3 className="mb-2 font-semibold text-ink">Why {symbol} moved</h3>
            <p className="text-sm leading-6 text-slate-700">{text}</p>
        </article>
    );
}
