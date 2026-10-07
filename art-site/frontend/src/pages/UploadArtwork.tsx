import { useState } from "react";
import { authFetch } from "../utils/authFetch";
import { useNavigate } from "react-router-dom";
import { parsePrice } from "../utils/price";

export default function UploadArtwork() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const navigate = useNavigate();
    const [tags, setTags] = useState("");
    const [commissionOpen, setCommissionOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [error, setError] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [priceError, setPriceError] = useState("");

    const price_cents = parsePrice(price);
    
    function handlePriceBlur() {
        if (price && Number.isNaN(price_cents)) {
            setPriceError("Please enter a valid number for the price.");
        } else {
            setPriceError("");
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (price && Number.isNaN(price_cents)) {
            setPriceError("Please enter a valid number for the price.");
            return;
        }
        setError("");
        setIsUploading(true);

        try {
            const sigResponse = await authFetch("/api/uploads/signature", {method: "POST"});
            if (!sigResponse.ok) {
                throw new Error("Failed to get upload signature.");
            }
            const sigData = await sigResponse.json();

            const formData = new FormData();
            if (!selectedFile) {
                setError("Please select a file to upload.");
                return;
            }
            formData.append("file", selectedFile as File);
            formData.append("api_key", sigData.api_key);
            formData.append("timestamp", sigData.timestamp);
            formData.append("signature", sigData.signature);

            const cloudinaryResponse = await fetch("https://api.cloudinary.com/v1_1/" + sigData.cloud_name + "/image/upload", { method: "POST", body: formData });
            if (!cloudinaryResponse.ok) {
                throw new Error("Failed to upload image to Cloudinary.");
            }
            const cloudinaryData = await cloudinaryResponse.json();

            const artworkResponse = await authFetch("/api/artwork", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title,
                    description,
                    image_url: cloudinaryData.secure_url,
                    price_cents,
                    commission_open: commissionOpen,
                    tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0),
                }),
            });
            if (!artworkResponse.ok) {
                throw new Error("Failed to save artwork.");
            }
            navigate("/gallery");
        } catch (err) {
            setError("Failed to upload artwork. Please try again.");
            return;
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div>
            <form className="form-container"onSubmit={handleSubmit}>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title"/>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description"/>
                <input value={price} onChange={(e) => setPrice(e.target.value)} onBlur={handlePriceBlur} placeholder="Price"/>
                {priceError && <p className="error-message">{priceError}</p>}
                <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma-separated)"/>
                <label className="checkbox-field">
                    <input type="checkbox" checked={commissionOpen} onChange={(e) => setCommissionOpen(e.target.checked)} />
                    <span>Open for Commissions</span>
                </label>
                <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)} />
                <button type="submit" className="btn-primary" disabled={isUploading}>
                    {isUploading ? "Uploading..." : "Upload Artwork"}
                </button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    )
}