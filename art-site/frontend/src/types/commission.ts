export interface Commission {
    id: number;
    customer_name: string;
    customer_email: string;
    description: string;
    reference_image_url: string | null;
    status: string;
    created_at: string;
}