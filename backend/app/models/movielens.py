
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    UniqueConstraint
)
from app.database.db import Base


class MovieLensMovie(Base):
    __tablename__ = "movielens_movies"

    movie_id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    genres = Column(String, nullable=True)
    tmdb_id = Column(Integer, nullable=True)


class MovieLensRating(Base):
    __tablename__ = "movielens_ratings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)

    movie_id = Column(
        Integer,
        ForeignKey("movielens_movies.movie_id"),
        nullable=False,
        index=True
    )

    rating = Column(Float, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "movie_id",
            name="unique_user_movie_rating"
        ),
    )
