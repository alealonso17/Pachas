// "2026-10-03", "2026-10-06" → "3 – 6 Oct"
export function formatDateRange(from: string | Date, to: string | Date) {
    const start = new Date(from);
    const end = new Date(to);

    const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric" });
    const dayMonth = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const full = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    // años distintos: "28 Dec 2026 – 2 Jan 2027"
    if (start.getFullYear() !== end.getFullYear()) {
        return `${full(start)} – ${full(end)}`;
    }

    // meses distintos: "30 Sep – 2 Oct"
    if (start.getMonth() !== end.getMonth()) {
        return `${dayMonth(start)} – ${dayMonth(end)}`;
    }

    // mismo mes: "3 – 6 Oct"
    return `${day(start)} – ${dayMonth(end)}`;
}