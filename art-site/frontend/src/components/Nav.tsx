import { Link } from "react-router-dom";
import "./Nav.css";

export default function Nav() {
    return (
        <nav className="nav">
            <Link to="/" className="nav-link">runiccalyx</Link>
            <span className="nav-link nav-link-disabled" title="Temporarily unavailable">
                Gallery
            </span>
            <span className="nav-link nav-link-disabled" title="Temporarily unavailable">
                Commission
            </span>
        </nav>
    );
}