const POSITIVE_WORDS = ["beat", "surge", "upgrade", "growth", "record", "bullish", "strong"];
const NEGATIVE_WORDS = ["miss", "drop", "downgrade", "lawsuit", "weak", "bearish", "cut"];

export type SentimentLabel = "Positive" | "Negative" | "Mixed";

export function scoreSentiment(headlines: string[]): SentimentLabel {
    let pos = 0;
    let neg = 0;

    for (const line of headlines) {
        const text = line.toLowerCase();
        for (const w of POSITIVE_WORDS) {
            if (text.includes(w)) pos += 1;
        }
        for (const w of NEGATIVE_WORDS) {
            if (text.includes(w)) neg += 1;
        }
    }

    if (pos > neg + 1) return "Positive";
    if (neg > pos + 1) return "Negative";
    return "Mixed";
}
