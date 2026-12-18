
from sqlalchemy import Column, Integer, String, Float
from app.database.db import Base


class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True)

    # External TMDB ID
    tmdb_id = Column(Integer, unique=True, index=True, nullable=False)

    title = Column(String, nullable=False)
    original_title = Column(String, nullable=True)

    original_language = Column(String, index=True, nullable=True)

    genre = Column(String, nullable=True)
    release_date = Column(String, nullable=True)
    release_year = Column(Integer, nullable=True)

    rating = Column(Float, default=0.0)
    vote_count = Column(Integer, default=0)
    popularity = Column(Float, default=0.0)

    poster = Column(String, nullable=True)
    backdrop = Column(String, nullable=True)
    overview = Column(String, nullable=True)
