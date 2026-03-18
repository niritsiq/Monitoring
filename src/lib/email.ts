import { Resend } from "resend";
import { DailyCopilotEmail } from "@/emails/daily-copilot";

type SendDailyEmailParams = {
    to: string;
    userName?: string | null;
    totalValue: number;
    dayChangePct: number;
    chartUrl: string;
    narrative: string;
};

export async function sendDailyCopilotEmail(params: SendDailyEmailParams): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) return;

    const resend = new Resend(apiKey);

    await resend.emails.send({
        from,
        to: params.to,
        subject: "Your Daily Copilot Report",
        react: DailyCopilotEmail({
            userName: params.userName,
            totalValue: params.totalValue,
            dayChangePct: params.dayChangePct,
            chartUrl: params.chartUrl,
            narrative: params.narrative
        })
    });
}
