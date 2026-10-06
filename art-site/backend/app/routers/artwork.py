from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db import get_session
from app.models import Artwork
from app.schemas import ArtworkCreate, ArtworkUpdate
from app.dependencies import require_admin

router = APIRouter(prefix="/api/artwork", tags=["artworks"])

@router.get("")
def get_artworks(session: Session = Depends(get_session)):
    # Logic to retrieve artworks from the database
    statement = select(Artwork).order_by(Artwork.created_at.desc())
    artworks = session.exec(statement).all()
    return artworks

@router.get("/{artwork_id}")
def get_artwork(artwork_id: int, session: Session = Depends(get_session)):
    # Logic to retrieve a specific artwork by ID
    artwork = session.get(Artwork, artwork_id)
    if not artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")
    return artwork

@router.post("")
def create_artwork(artwork: ArtworkCreate, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to create a new artwork in the database
    db_artwork = Artwork(**artwork.model_dump())
    session.add(db_artwork)
    session.commit()
    session.refresh(db_artwork)
    return db_artwork

@router.patch("/{artwork_id}")
def update_artwork(artwork_id: int, artwork: ArtworkUpdate, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to update an existing artwork in the database
    db_artwork = session.get(Artwork, artwork_id)
    if not db_artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")
    for field, value in artwork.model_dump(exclude_unset=True).items():
        setattr(db_artwork, field, value)
    session.commit()
    session.refresh(db_artwork)
    return db_artwork

@router.delete("/{artwork_id}")
def delete_artwork(artwork_id: int, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to delete an artwork from the database
    db_artwork = session.get(Artwork, artwork_id)
    if not db_artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")
    session.delete(db_artwork)
    session.commit()
    return {"detail": "Artwork deleted successfully"}