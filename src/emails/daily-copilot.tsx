import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Img,
    Preview,
    Section,
    Text
} from "@react-email/components";

type Props = {
    userName?: string | null;
    totalValue: number;
    dayChangePct: number;
    chartUrl: string;
    narrative: string;
};

export function DailyCopilotEmail({ userName, totalValue, dayChangePct, chartUrl, narrative }: Props) {
    return (
        <Html>
            <Head />
            <Preview>Your Daily Copilot portfolio summary</Preview>
            <Body style={{ backgroundColor: "#f6f9fc", margin: "0", padding: "24px" }}>
                <Container style={{ backgroundColor: "#ffffff", borderRadius: "12px", padding: "24px" }}>
                    <Heading style={{ color: "#10212b" }}>Morning Report, {userName ?? "Investor"}</Heading>
                    <Section>
                        <Text style={{ fontSize: "18px", margin: "0" }}>
                            Account Balance: <strong>${totalValue.toFixed(2)}</strong>
                        </Text>
                        <Text style={{ fontSize: "16px", color: dayChangePct >= 0 ? "#166534" : "#b91c1c" }}>
                            24h Change: {dayChangePct.toFixed(2)}%
                        </Text>
                    </Section>
                    <Section>
                        <Img src={chartUrl} alt="Portfolio cake chart" width="640" />
                    </Section>
                    <Section>
                        <Heading as="h3" style={{ color: "#10212b" }}>
                            Gemini Daily Narrative
                        </Heading>
                        <Text style={{ whiteSpace: "pre-line", lineHeight: "1.5" }}>{narrative}</Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}
