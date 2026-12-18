
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.db import Base


class WatchHistory(Base):
    __tablename__ = "watch_history"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(String, index=True, nullable=False)

    movie_id = Column(
        Integer,
        ForeignKey("movies.id"),
        nullable=False
    )

    watched_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
