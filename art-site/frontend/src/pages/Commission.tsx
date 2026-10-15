import { useState } from "react";
import type { CommissionType } from "../types/commission";
import { COMMISSION_TYPE_LABELS } from "../types/commission";

export default function Commission() {

    const [customerName, setCustomerName] = useState("");
    const [customerEmail, setCustomerEmail] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [commissionType, setCommissionType] = useState<CommissionType>("art");
    const [shippingAddress, setShippingAddress] = useState("")

    const needsAddress = commissionType === "custom_yarn" || commissionType === "crochet";

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);
        setSuccess(false);

        try {
            let referenceImageUrl: string | undefined = undefined;

            if (selectedFile) {
                const sigResponse = await fetch("/api/uploads/commission-signature", {method: "POST"});
                if (!sigResponse.ok) {
                    throw new Error("Failed to get upload signature.");
                }
                const sigData = await sigResponse.json();

                const formData = new FormData();
                formData.append("file", selectedFile as File);
                formData.append("api_key", sigData.api_key);
                formData.append("timestamp", sigData.timestamp);
                formData.append("signature", sigData.signature);
                formData.append("folder", sigData.folder);

                const cloudinaryResponse = await fetch("https://api.cloudinary.com/v1_1/" + sigData.cloud_name + "/image/upload", { method: "POST", body: formData });
                if (!cloudinaryResponse.ok) {
                    throw new Error("Failed to upload image to Cloudinary.");
                }
                const cloudinaryData = await cloudinaryResponse.json();

                referenceImageUrl = cloudinaryData.secure_url;
            }

            const commissionResponse = await fetch("/api/commissions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    customer_name:customerName,
                    customer_email: customerEmail,
                    description,
                    reference_image_url: referenceImageUrl,
                    commission_type: commissionType,
                    shipping_address: needsAddress ? (shippingAddress.trim() || null) : null,                }),
            });
            if (!commissionResponse.ok) {
                throw new Error("Failed to save commission.");
            }
            setSuccess(true);
        } catch (err) {
            setError("Failed to upload commission. Please try again.");
            return;
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div>
            <form className="form-container" onSubmit={handleSubmit}>
                <label className="field">
                    <span>What would you like?</span>
                    <select value={commissionType} onChange={(e) => setCommissionType(e.target.value as CommissionType)}>
                        {Object.entries(COMMISSION_TYPE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </label>

                {commissionType === "custom_yarn" && (
                    <p className="field-hint">
                        Describe the colors you want. I'll email you to confirm colors and price.
                    </p>
                )}

                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Name" required />
                <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="Email" required />
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" required />

                {needsAddress && (
                    <label className="field">
                        <span>Shipping address (optional)</span>
                        <textarea value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />
                        <small className="field-hint">Only used to ship your order.</small>
                    </label>
                )}

                <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)} />
                <button className="btn-primary" type="submit" disabled={isSubmitting}>
                    Submit Commission
                </button>
                {error && <p className="error-message">{error}</p>}
                {success && <p className="success-message">Commission submitted successfully!</p>}
            </form>
        </div>
    );
}
