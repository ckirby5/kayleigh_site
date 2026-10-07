export function formatPrice(price: number | null): string {
    if (price == null) {
        return "Not for sale";
    }
    return `$${(price / 100).toFixed(2)}`;
}

export function parsePrice(price: string): number | null {
    const trimmed = price.trim();
    if (trimmed === "") {
        return null;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
        return NaN;
    }
    return Math.round(parsed * 100);
}