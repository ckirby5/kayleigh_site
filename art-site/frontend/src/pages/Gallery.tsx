import { useEffect, useState } from "react";

type Artwork = {
  id: number;
  title: string;
  description?: string;
  image_url: string;
  price_cents?: number;
};

export default function Gallery() {
  const [artwork, setArtwork] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Gallery useEffect firing");
    fetch("/api/artwork", { cache: "no-store" })
      .then((res) => res.json())
      .then(setArtwork)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading gallery…</p>;

  return (
    <main>
      <h1>Gallery</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" }}>
        {artwork.map((piece) => (
          <div key={piece.id}>
            <img src={piece.image_url} alt={piece.title} style={{ width: "100%" }} />
            <h3>{piece.title}</h3>
          </div>
        ))}
      </div>
    </main>
  );
}
