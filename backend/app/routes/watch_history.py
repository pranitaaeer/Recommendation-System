
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.movie import Movie
from app.models.watch_history import WatchHistory

router = APIRouter(
    prefix="/watch-history",
    tags=["Watch History"]
)

DEMO_USER_ID = 1


@router.post("/{movie_id}")
def add_to_watch_history(
    movie_id: int,
    db: Session = Depends(get_db)
):
    movie = db.query(Movie).filter(
        Movie.tmdb_id == movie_id
    ).first()

    if not movie:
        raise HTTPException(
            status_code=404,
            detail="Movie not found"
        )

    history = WatchHistory(
        user_id=DEMO_USER_ID,
        movie_id=movie.id
    )

    db.add(history)
    db.commit()

    return {"message": "Movie added to watch history"}


@router.get("/")
def get_watch_history(
    db: Session = Depends(get_db)
):
    history = (
        db.query(WatchHistory, Movie)
        .join(Movie, WatchHistory.movie_id == Movie.id)
        .filter(WatchHistory.user_id == DEMO_USER_ID)
        .order_by(WatchHistory.watched_at.desc())
        .all()
    )

    return [
        {
            "id": movie.tmdb_id,
            "title": movie.title,
            "genre": movie.genre,
            "poster": movie.poster,
            "rating": movie.rating,
            "watched_at": watched_at.watched_at
        }
        for watched_at, movie in history
    ]
