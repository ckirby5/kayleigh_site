export function formatPrice(price: number | null): string {
    if (price == null) {
        return "Not for sale";
    }
    return `$${(price / 100).toFixed(2)}`;
} 