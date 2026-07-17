from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db import get_session
from app.models import Artwork
from app.schemas import ArtworkCreate

router = APIRouter(prefix="/api/artwork", tags=["artworks"])

@router.get("")
def get_artworks(session: Session = Depends(get_session)):
    # Logic to retrieve artworks from the database
    statement = select(Artwork)
    artworks = session.exec(statement).all()
    return artworks

@router.post("")
def create_artwork(artwork: ArtworkCreate, session: Session = Depends(get_session)):
    # Logic to create a new artwork in the database
    db_artwork = Artwork(**artwork.model_dump())
    session.add(db_artwork)
    session.commit()
    session.refresh(db_artwork)
    return db_artwork