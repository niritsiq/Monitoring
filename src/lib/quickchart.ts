type PieDatum = {
    label: string;
    value: number;
};

export function createQuickChartPieUrl(data: PieDatum[]): string {
    const labels = data.map((d) => d.label);
    const values = data.map((d) => Number(d.value.toFixed(2)));

    const config = {
        type: "pie",
        data: {
            labels,
            datasets: [
                {
                    data: values,
                    backgroundColor: ["#1f6f8b", "#f26b38", "#4d7c0f", "#c084fc", "#0ea5e9", "#f59e0b"]
                }
            ]
        },
        options: {
            plugins: {
                legend: {
                    position: "right"
                },
                title: {
                    display: true,
                    text: "Portfolio Allocation"
                }
            }
        }
    };

    const encoded = encodeURIComponent(JSON.stringify(config));
    return `https://quickchart.io/chart?width=700&height=400&c=${encoded}`;
}
