import React from "react";
import "./ArtworkRow.css";
import type { Artwork } from "../types/artwork";
import { authFetch } from "../utils/authFetch";
import { formatPrice, parsePrice } from "../utils/price";

type Props = {
    artwork: Artwork;
    onUpdated: (updated: Artwork) => void;
    onDeleted: (id: number) => void;
}

type DraftFields = {
    title: string;
    description: string;
    price: string;
    tags: string;
    commissionOpen: boolean;
}

export default function ArtworkRow({ artwork, onUpdated, onDeleted }: Props) {
    const [isSaving, setIsSaving] = React.useState(false);
    const [rowError, setRowError] = React.useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = React.useState(false);
    const [imageFailed, setImageFailed] = React.useState(false);
    const [isEditing, setIsEditing] = React.useState(false);
    const [draft, setDraft] = React.useState<DraftFields | null>(null);
    const [priceError, setPriceError] = React.useState<string | null>(null);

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

    const startEditing = () => {
        setDraft({
            title: artwork.title,
            description: artwork.description ?? "",
            price: artwork.price_cents == null ? "" : (artwork.price_cents / 100).toFixed(2),
            tags: artwork.tags?.join(", ") ?? "",
            commissionOpen: artwork.commission_open,
        });
        setIsEditing(true);
        setPriceError(null);
        setRowError(null);
        };
        const handleSave = async () => {
        if (!draft) return;
        setRowError(null);
        setPriceError(null);

        if (draft.title.trim() === "") {
            setRowError("Title can't be empty.");
            return;
        }
        const priceCents = parsePrice(draft.price);
        if (priceCents !== null && Number.isNaN(priceCents)) {
            setPriceError("Enter a valid price, or leave it blank if not for sale.");
            return;
        }

        setIsSaving(true);
        try {
            const response = await authFetch(`/api/artwork/${artwork.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title: draft.title.trim(),
                    description: draft.description.trim() || null,
                    price_cents: priceCents,
                    tags: draft.tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0),
                    commission_open: draft.commissionOpen,
                }),
            });
            if (!response.ok) {
                throw new Error("Failed to update artwork");
            }
            const updated: Artwork = await response.json();
            onUpdated(updated);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            setRowError((err as Error).message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="artwork-row">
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

            {isEditing && draft ? (
                <div className="artwork-row-body">
                    <label className="field">
                        <span>Title</span>
                        <input
                            value={draft.title}
                            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        />
                    </label>
                    <label className="field">
                        <span>Description</span>
                        <textarea
                            value={draft.description}
                            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                        />
                    </label>
                    <label className="field">
                        <span>Price (leave blank if not for sale)</span>
                        <input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                    </label>
                    {priceError && <p className="error-message">{priceError}</p>}
                    <label className="field">
                        <span>Tags (comma separated)</span>
                        <input
                            value={draft.tags}
                            onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                        />
                    </label>
                    <label className="checkbox-field">
                        <input
                            type="checkbox"
                            checked={draft.commissionOpen}
                            onChange={(e) => setDraft({ ...draft, commissionOpen: e.target.checked })}
                        />
                        <span>Open for commissions</span>
                    </label>
                    <div className="artwork-row-actions">
                        <button type="button" className="btn-primary" onClick={handleSave} disabled={isSaving}>
                            Save
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <div className="artwork-row-body">
                    <div className="artwork-row-details">
                        <h3 className="artwork-row-title">{artwork.title}</h3>
                        {artwork.description && <p>{artwork.description}</p>}
                        <p className="artwork-row-price">{formatPrice(artwork.price_cents)}</p>
                        {artwork.tags && artwork.tags.length > 0 && (
                            <ul className="artwork-tags">
                                {artwork.tags.map((tag, i) => (
                                    <li key={`${tag}-${i}`} className="artwork-tag">{tag}</li>
                                ))}
                            </ul>
                        )}
                        {artwork.commission_open && <span className="commission-badge">Commission open</span>}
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
                            <>
                                <button type="button" className="btn-secondary" onClick={startEditing} disabled={isSaving}>
                                    Edit
                                </button>
                                <button type="button" className="btn-danger-outline" onClick={() => setConfirmingDelete(true)} disabled={isSaving}>
                                    Delete
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {rowError && <p className="error-message">{rowError}</p>}
        </div>
    );
}