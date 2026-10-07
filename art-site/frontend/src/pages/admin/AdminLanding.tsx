import { Link, useNavigate } from "react-router-dom";
import "./AdminLanding.css";

const SECTIONS = [
    { to: "/admin/artwork", title: "Artwork", blurb: "Edit, reprice, or remove pieces in the gallery." },
    { to: "/admin/commissions", title: "Commissions", blurb: "See requests and update their status." },
    { to: "/admin/upload", title: "Upload", blurb: "Add a new piece to the gallery." },
];

export default function AdminLanding() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/login");
    };

    return (
        <div className="admin-landing">
            <div className="admin-landing-header">
                <h1>Admin</h1>
                <button type="button" className="btn-secondary" onClick={handleLogout}>
                    Logout
                </button>
            </div>
            <div className="admin-cards">
                {SECTIONS.map(s => (
                    <Link key={s.to} to={s.to} className="admin-card">
                        <h2>{s.title}</h2>
                        <p>{s.blurb}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}