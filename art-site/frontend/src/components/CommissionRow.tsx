import React from "react";
import type { Commission } from "../types/commission";
import { authFetch } from "../utils/authFetch";
import { formatDate } from "../utils/formatDate";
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
    onUpdated: (status: string) => void;
    onDeleted: (id: number) => void;
};

export default function CommissionRow({ commission, onUpdated, onDeleted }: Props) {
    const [isSaving, setIsSaving] = React.useState(false);
    const [rowError, setRowError] = React.useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = React.useState(false);
    const [imageFailed, setImageFailed] = React.useState(false);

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
            onUpdated(newStatus);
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
                <div className="commission-row-details">
                    <p>Customer Name: {commission.customer_name}</p>
                    <p>Customer Email: {commission.customer_email}</p>
                    <p>Description: {commission.description}</p>
                    <p>Created At: {formatDate(commission.created_at)}</p>
                </div>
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
                    <button type="button" className="btn-danger-outline" onClick={() => setConfirmingDelete(true)} disabled={isSaving}>
                        Delete
                    </button>
                )}
            </div>

            {rowError && <p className="error-message">{rowError}</p>}
        </div>
    );
}