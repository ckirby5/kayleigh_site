import { Link, useNavigate } from "react-router-dom";
import { ACCESS_TOKEN_KEY } from "../../utils/tokenConst";

export default function AdminLanding() {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        navigate("/login");
    };
    return (
        <div>
            <h1>Admin</h1>
            <div>
                <Link to="/admin/upload">Upload Artwork</Link>
            </div>
            <div>
                <Link to="/admin/commissions">View Commissions</Link>
            </div>
            <div>
                <Link to="/admin/artwork">Artwork</Link>
            </div>
            <div>
                <button type="button" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </div>
    );
}