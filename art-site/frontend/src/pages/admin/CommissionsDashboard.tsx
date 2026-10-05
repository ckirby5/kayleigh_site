import React from "react";
import { authFetch } from "../../utils/authFetch";
import CommissionRow from "../../components/CommissionRow";
import type { Commission } from "../../types/commission";

export default function CommissionsDashboard() {

    const [commissions, setCommissions] = React.useState<Commission[]>([]);
    const [error, setError] = React.useState<string | null>(null);

    const setCommissionStatus = (id: number, status: string) => {
        setCommissions(prev =>
            prev.map(c => (c.id === id ? { ...c, status } : c))
        );
    };

    const removeCommission = (id: number) => {
        setCommissions(prev => prev.filter(c => c.id !== id));
    };

    const fetchCommissions = async () => {
        try {
            const response = await authFetch("/api/commissions");
            if (!response.ok) {
                throw new Error("Failed to fetch commissions");
            }
            const data = await response.json();
            setCommissions(data);
        } catch (err) {
            console.error(err);
            setError((err as Error).message);
        }
    };

    React.useEffect(() => {
        fetchCommissions();
    }, []);

    return (
        <div className="comm-container">
            {commissions.map(c => (
                <CommissionRow key={c.id} commission={c} onUpdated={(status: string) => setCommissionStatus(c.id, status)} onDeleted={removeCommission}/>            
                ))
            }
            {error && <p className="error-message">Error: {error}</p>}
        </div>
    );
}