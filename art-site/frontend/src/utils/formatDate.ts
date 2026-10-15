export function formatDate(dateString: string): string {
    const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(dateString);
    const date = new Date(hasZone ? dateString : dateString + "Z");
    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }
    return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}