import React from "react";
import { authFetch } from "../../utils/authFetch";
import CommissionRow from "../../components/CommissionRow";
import type { Commission } from "../../types/commission";
import { Link } from "react-router-dom";

export default function CommissionsDashboard() {

    const [commissions, setCommissions] = React.useState<Commission[]>([]);
    const [error, setError] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState<boolean>(true);

    const replaceCommission = (updated: Commission) => {
        setCommissions(prev =>
            prev.map(c => (c.id === updated.id ? updated : c))
        );
    };

    const removeCommission = (id: number) => {
        setCommissions(prev => prev.filter(c => c.id !== id));
    };

    const fetchCommissions = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authFetch("/api/commissions");
            if (!response.ok) {
                throw new Error("Failed to fetch commissions");
            }
            const data = await response.json();
            setCommissions(data);
        } catch (err) {
            console.error(err);
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    React.useEffect(() => {
        fetchCommissions();
    }, []);

    return (
        <div className="comm-container">
            <Link className="back-link" to="/admin">← Back to admin</Link>
            {isLoading && <p>Loading…</p>}
            {!isLoading && !error && commissions.length === 0 && <p>No commissions found.</p>}
            {commissions.map(c => (
                <CommissionRow key={c.id} commission={c} onUpdated={replaceCommission} onDeleted={removeCommission}/>            
                ))
            }
            {error && <p className="error-message">Error: {error}</p>}
        </div>
    );
}