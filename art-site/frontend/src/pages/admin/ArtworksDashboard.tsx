import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import ArtworkRow from "../../components/ArtworkRow";
import type { Artwork } from "../../types/artwork";


export default function ArtworksDashboard() {
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        // Fetch artworks from the API
        const fetchArtworks = async () => {
            try {
                const response = await fetch("/api/artwork");
                if (!response.ok) {
                    throw new Error("Failed to fetch artworks");
                }
                const data: Artwork[] = await response.json();
                setArtworks(data);
            } catch (err: any) {
                setError(err.message);
            }
        };
        fetchArtworks();
    }, []);

    const replaceArtwork = (updatedArtwork: Artwork) => {
        setArtworks((prevArtworks) =>
            prevArtworks.map((artwork) =>
                artwork.id === updatedArtwork.id ? updatedArtwork : artwork
            )
        );
    };
    const deleteArtwork = (artworkId: number) => {
        setArtworks((prevArtworks) =>
            prevArtworks.filter((artwork) => artwork.id !== artworkId)
        );
    };

    return (
        <div className="artworks-container">
            <Link className="back-link"to="/admin">← Back to admin</Link>
            <Link to="/admin/upload" className="add-artwork-link">Add New Artwork</Link>
            {artworks.map(a => (
                <ArtworkRow key={a.id} artwork={a} onDeleted={deleteArtwork} onUpdated={replaceArtwork} />
                ))
        }
            {error && <p className="error-message">{error}</p>}

        </div>
    );
}