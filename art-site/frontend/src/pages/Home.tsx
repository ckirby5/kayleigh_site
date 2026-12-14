import { Link } from "react-router-dom";
import "./Home.css";

const OFFERINGS = [
    { title: "Anime Art", text: "Character illustrations and custom pieces in a bold, colorful anime style." },
    { title: "Crochet", text: "Handmade crochet pieces, made to order." },
    { title: "Custom-Dyed Yarn", text: "Hand-dyed yarn in the exact colors you pick." },
];

export default function Home() {
    return (
        <main className="home">
            <section className="home-hero">
                <p className="home-eyebrow">Artist · Crocheter · Yarn Dyer</p>
                <h1 className="home-title">runiccalyx</h1>
                <p className="home-tagline">
                    Anime-style art, handmade crochet, and custom-dyed yarn, all made with care.
                </p>
                <div className="home-cta">
                    <span className="home-pill">Gallery · coming soon</span>
                    <span className="home-pill">Commissions · coming soon</span>
                </div>
            </section>

            <section className="home-section">
                <h2>What I make</h2>
                <div className="home-grid">
                    {OFFERINGS.map((o) => (
                        <article key={o.title} className="home-card">
                            <h3>{o.title}</h3>
                            <p>{o.text}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="home-section home-about">
                <h2>About</h2>
                <p>
                    A portfolio and commission site built as a full-stack project with React, TypeScript,
                    FastAPI, and PostgreSQL. Gallery and commission pages are temporarily unavailable
                    while the site is being finished.
                </p>
                <Link to="/login" className="home-subtle-link">Admin</Link>
            </section>
        </main>
    );
}