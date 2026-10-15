export type CommissionType = "art" | "crochet" | "custom_yarn";

export const COMMISSION_TYPE_LABELS: Record<CommissionType, string> = {
    art: "Art",
    crochet: "Crochet",
    custom_yarn: "Custom-dyed Yarn",
};

export interface Commission {
    id: number;
    customer_name: string;
    customer_email: string;
    description: string;
    reference_image_url: string | null;
    status: string;
    created_at: string;
    commission_type: CommissionType;
    quoted_price_cents: number | null;
    notes: string | null;
    shipping_address: string | null;
}