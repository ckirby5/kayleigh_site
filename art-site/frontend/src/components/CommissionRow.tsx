import React from "react";
import type { Commission } from "../types/commission";
import { authFetch } from "../utils/authFetch";
import { formatDate } from "../utils/formatDate";
import { COMMISSION_TYPE_LABELS } from "../types/commission";
import { formatPrice, parsePrice } from "../utils/price";
import "./CommissionRow.css";

const STATUS_LABELS: Record<string, string> = {
    new: "New",
    quoted: "Quoted",
    paid: "Paid",
    in_progress: "In Progress",
    done: "Done",
};

type Props = {
    commission: Commission;
    onUpdated: (updated: Commission) => void;
    onDeleted: (id: number) => void;
};

type DraftFields = {
    quotedPrice: string;
    notes: string;
    shippingAddress: string;
};

const toDraft = (c: Commission): DraftFields => ({
    quotedPrice: c.quoted_price_cents != null ? (c.quoted_price_cents / 100).toFixed(2) : "",
    notes: c.notes || "",
    shippingAddress: c.shipping_address || "",
});

export default function CommissionRow({ commission, onUpdated, onDeleted }: Props) {
    const [isSaving, setIsSaving] = React.useState(false);
    const [rowError, setRowError] = React.useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = React.useState(false);
    const [imageFailed, setImageFailed] = React.useState(false);
    const [isEditing, setIsEditing] = React.useState(false);
    const [priceError, setPriceError] = React.useState<string | null>(null);
    const [draftFields, setDraftFields] = React.useState<DraftFields>(toDraft(commission));


    const startEditing = () => {
        setDraftFields(toDraft(commission));
        setPriceError(null);
        setRowError(null);
        setIsEditing(true);
    }

    const handleSave = async () => {
        setPriceError(null);
        setRowError(null);
        const cents = parsePrice(draftFields.quotedPrice);
        if (Number.isNaN(cents)) {
            setPriceError("Invalid price");
            return;
        }
        
        setIsSaving(true);

        try {
            const response = await authFetch(`/api/commissions/${commission.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    quoted_price_cents: cents,
                    notes: draftFields.notes.trim() || null,
                    shipping_address: draftFields.shippingAddress.trim() || null,
                }),
            });
            if (!response.ok) {
                throw new Error("Failed to save changes");
            }
            const updated = await response.json();
            onUpdated(updated);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            setRowError((err as Error).message);
        } finally {
            setIsSaving(false);
        }
    }

    const handleStatusChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = event.target.value;
        setIsSaving(true);
        setRowError(null);
        try {
            const response = await authFetch(`/api/commissions/${commission.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (!response.ok) {
                throw new Error("Failed to update status");
            }
            onUpdated({ ...commission, status: newStatus });
        } catch (err) {
            console.error(err);
            setRowError((err as Error).message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsSaving(true);
        setRowError(null);
        try {
            const response = await authFetch(`/api/commissions/${commission.id}`, {
                method: "DELETE",
            });
            if (!response.ok) {
                throw new Error("Failed to delete commission");
            }
            onDeleted(commission.id);
        } catch (err) {
            console.error(err);
            setRowError((err as Error).message);
            setConfirmingDelete(false);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="commission-row">
            <div className="commission-row-body">
                {isEditing ? (
                    <div className="commission-row-editing">
                        <div className="commission-row-heading">
                            <h3>{commission.customer_name}</h3>
                            <span className="type-badge">{COMMISSION_TYPE_LABELS[commission.commission_type]}</span>
                        </div>

                        <label className="field">
                            <span>Quote (leave blank if none yet)</span>
                            <input
                                value={draftFields.quotedPrice}
                                onChange={(e) => setDraftFields({ ...draftFields, quotedPrice: e.target.value })}
                            />
                        </label>
                        {priceError && <p className="error-message">{priceError}</p>}

                        <label className="field">
                            <span>Notes</span>
                            <textarea
                                value={draftFields.notes}
                                onChange={(e) => setDraftFields({ ...draftFields, notes: e.target.value })}
                            />
                        </label>

                        <label className="field">
                            <span>Shipping address</span>
                            <textarea
                                value={draftFields.shippingAddress}
                                onChange={(e) => setDraftFields({ ...draftFields, shippingAddress: e.target.value })}
                            />
                        </label>

                        <div className="commission-row-buttons">
                            <button type="button" className="btn-primary" onClick={handleSave} disabled={isSaving}>
                                Save
                            </button>
                            <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="commission-row-details">
                        <div className="commission-row-heading">
                            <h3>{commission.customer_name}</h3>
                            <span className="type-badge">{COMMISSION_TYPE_LABELS[commission.commission_type]}</span>
                        </div>
                        <p>
                            <a href={`mailto:${commission.customer_email}`}>{commission.customer_email}</a>
                        </p>
                        <p>{commission.description}</p>
                        <p className="commission-row-quote">
                            Quote: {commission.quoted_price_cents == null ? "No quote yet" : formatPrice(commission.quoted_price_cents)}
                        </p>
                        {commission.notes && (
                            <div>
                                <span className="commission-row-label">Notes</span>
                                <p className="commission-row-multiline">{commission.notes}</p>
                            </div>
                        )}
                        {commission.shipping_address && (
                            <div>
                                <span className="commission-row-label">Ship to</span>
                                <p className="commission-row-multiline">{commission.shipping_address}</p>
                            </div>
                        )}
                        <p className="commission-row-date">Created {formatDate(commission.created_at)}</p>
                    </div>
                )}

                {commission.reference_image_url && !imageFailed && (
                    <a href={commission.reference_image_url} target="_blank" rel="noreferrer">
                        <img
                            className="commission-row-image"
                            src={commission.reference_image_url}
                            alt="Reference"
                            onError={() => setImageFailed(true)}
                        />
                    </a>
                )}
            </div>

            <div className="commission-row-actions">
                <select onChange={handleStatusChange} value={commission.status} disabled={isSaving}>
                    {Object.entries(STATUS_LABELS).map(([status, label]) => (
                        <option key={status} value={status}>{label}</option>
                    ))}
                </select>

                {confirmingDelete ? (
                    <>
                        <span>Delete this request?</span>
                        <button type="button" className="btn-danger" onClick={handleDelete} disabled={isSaving}>
                            Yes, delete
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setConfirmingDelete(false)} disabled={isSaving}>
                            Cancel
                        </button>
                    </>
                ) : (
                    <>
                        {!isEditing && (
                            <button type="button" className="btn-secondary" onClick={startEditing} disabled={isSaving}>
                                Edit
                            </button>
                        )}
                        <button type="button" className="btn-danger-outline" onClick={() => setConfirmingDelete(true)} disabled={isSaving}>
                            Delete
                        </button>
                    </>
                )}
            </div>

            {rowError && <p className="error-message">{rowError}</p>}
        </div>
    );
}