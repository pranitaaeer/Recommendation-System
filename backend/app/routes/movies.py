
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.services.tmdb import sync_movies, get_or_fetch_movie
from app.models.movie import Movie
from fastapi import APIRouter, Depends, HTTPException, Query

router = APIRouter(prefix="/movies", tags=["Movies"])


@router.post("/sync")
async def sync_movie_data(db: Session = Depends(get_db)):
    try:
        result = await sync_movies(db)
        return result

    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.get("/")
def get_movies(
    language: str | None = Query(default=None),
    genre: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db)
):
    query = db.query(Movie)

    if language:
        query = query.filter(
            Movie.original_language == language
        )

    if genre:
        query = query.filter(
            Movie.genre.ilike(f"%{genre}%")
        )

    if search:
        query = query.filter(
            Movie.title.ilike(f"%{search}%")
        )

    return query.order_by(
        Movie.popularity.desc()
    ).all()


@router.get("/{movie_id}")
async def get_movie_details(
    movie_id: int,
    db: Session = Depends(get_db)
):
    try:
        movie = await get_or_fetch_movie(db, movie_id)

        if not movie:
            raise HTTPException(
                status_code=404,
                detail="Movie not found on TMDB"
            )

        return movie

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to fetch movie details: {str(error)}"
        )
