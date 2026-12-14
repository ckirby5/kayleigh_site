import { Link } from "react-router-dom";
import "./Home.css";

export default function Unavailable({ name }: { name: string }) {
    return (
        <main className="home">
            <section className="home-hero">
                <h1 className="home-title">{name}</h1>
                <p className="home-tagline">This page is temporarily unavailable. Check back soon!</p>
                <Link to="/" className="btn-primary">Back home</Link>
            </section>
        </main>
    );
}