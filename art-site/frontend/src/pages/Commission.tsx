import { useState } from "react";


export default function Commission() {

    const [customerName, setCustomerName] = useState("");
    const [customerEmail, setCustomerEmail] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);



    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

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
                }),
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
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Name"/>
                <input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="Email"/>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description"/>
                <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)} />
                <button className="btn-primary" type="submit" disabled={isSubmitting}>
                    Submit Commission
                </button>
                {error && <p className="error-message">{error}</p>}
                {success && <p style={{ color: "green" }}>Commission submitted successfully!</p>}
            </form>
        </div>
    )
}
