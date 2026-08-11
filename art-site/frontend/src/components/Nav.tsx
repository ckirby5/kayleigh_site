import { Link } from "react-router-dom";
import "./Nav.css";


export default function Nav() {
    return (
        <nav className="nav">
            <Link to="/" className="nav-link">
                runicc.alyx
            </Link>
            <Link to="/gallery" className="nav-link">
                Gallery
            </Link>
            <Link to="/commission" className="nav-link">
                Commission
            </Link>
        </nav>
    );
}