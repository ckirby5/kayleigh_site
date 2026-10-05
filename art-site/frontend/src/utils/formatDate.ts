export function formatDate(dateString: string): string {
    const date = new Date(dateString + "Z");
    return date.toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit"});
}