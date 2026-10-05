export interface Artwork {
    id: number;
    title: string;
    description?: string | null;
    image_url: string;
    price_cents?: number | null;
    commission_open: boolean;
    tags?: string[] | null;
    created_at: string;
}