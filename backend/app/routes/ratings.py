
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.user_rating import UserRating

router = APIRouter(
    prefix="/ratings",
    tags=["User Ratings"]
)

DEMO_USER_ID = 1


@router.post("/{tmdb_id}")
def rate_movie(
    tmdb_id: int,
    rating: float,
    db: Session = Depends(get_db)
):
    if rating < 0.5 or rating > 5 or (rating * 2) % 1 != 0:
        raise HTTPException(
            status_code=400,
            detail="Rating must be between 0.5 and 5 in 0.5 increments."
        )

    existing_rating = db.query(UserRating).filter(
        UserRating.user_id == DEMO_USER_ID,
        UserRating.tmdb_id == tmdb_id
    ).first()

    if existing_rating:
        existing_rating.rating = rating
        message = "Rating updated successfully"
    else:
        new_rating = UserRating(
            user_id=DEMO_USER_ID,
            tmdb_id=tmdb_id,
            rating=rating
        )
        db.add(new_rating)
        message = "Rating submitted successfully"

    db.commit()

    return {
        "message": message,
        "user_id": DEMO_USER_ID,
        "tmdb_id": tmdb_id,
        "rating": rating
    }


@router.get("/{tmdb_id}")
def get_movie_rating(
    tmdb_id: int,
    db: Session = Depends(get_db)
):
    rating = db.query(UserRating).filter(
        UserRating.user_id == DEMO_USER_ID,
        UserRating.tmdb_id == tmdb_id
    ).first()

    return {
        "tmdb_id": tmdb_id,
        "user_id": DEMO_USER_ID,
        "rating": rating.rating if rating else None
    }
