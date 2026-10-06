import React from "react";
import type { Artwork } from "../types/artwork";
import { authFetch } from "../utils/authFetch";
import { formatPrice } from "../utils/price";

type Props = {
    artwork: Artwork;
    onUpdated: (updated: Artwork) => void;
    onDeleted: (id: number) => void;
}

export default function ArtworkRow({ artwork, onUpdated, onDeleted }: Props) {
    const [isSaving, setIsSaving] = React.useState(false);
    const [rowError, setRowError] = React.useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = React.useState(false);
    const [imageFailed, setImageFailed] = React.useState(false);

    const handleDelete = async () => {
        setIsSaving(true);
        setRowError(null);
        try {
            const response = await authFetch(`/api/artwork/${artwork.id}`, {
                method: "DELETE",
            });
            if (!response.ok) {
                throw new Error("Failed to delete artwork");
            }
            onDeleted(artwork.id);
        } catch (err) {
            console.error(err);
            setRowError((err as Error).message);
        } finally {
            setIsSaving(false);
            setConfirmingDelete(false);
        }
    };

    return (
        <div className = "artwork-row">
            <div className = "artwork-row-body">
                <div className="artwork-row-details">
                    {artwork.image_url && !imageFailed && (
                    <a href={artwork.image_url} target="_blank" rel="noreferrer">
                        <img
                            className="artwork-row-image"
                            src={artwork.image_url}
                            alt={artwork.title}
                            onError={() => setImageFailed(true)}
                        />
                    </a>
                )}
                    <p>Artwork Title: {artwork.title}</p>
                    <p>Artwork Description: {artwork.description}</p>
                    <p>Price: {formatPrice(artwork.price_cents)}</p>
                    <p>Tags: {artwork.tags?.join(", ")}</p>
                    {artwork.commission_open && <span className="commission-badge">Commission Open</span>}
                </div>
                <div className="artwork-row-actions">
                    {confirmingDelete ? (
                    <>
                        <span>Delete this piece?</span>
                        <button type="button" className="btn-danger" onClick={handleDelete} disabled={isSaving}>
                            Yes, delete
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setConfirmingDelete(false)} disabled={isSaving}>
                            Cancel
                        </button>
                    </>
                ) : (
                    <button type="button" className="btn-danger-outline" onClick={() => setConfirmingDelete(true)} disabled={isSaving}>
                        Delete
                    </button>
                )}
                </div>
            </div>
            {rowError && <p className="error-message">{rowError}</p>}
        </div>
    );
}