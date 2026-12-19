from sqlalchemy import (
    Column,
    Integer,
    Float,
    UniqueConstraint
)

from app.database.db import Base


class UserRating(Base):
    __tablename__ = "user_ratings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False, index=True)

    # TMDB movie ID
    tmdb_id = Column(Integer, nullable=False, index=True)

    rating = Column(Float, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "tmdb_id",
            name="unique_user_movie_rating"
        ),
    )