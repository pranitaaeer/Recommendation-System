
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.services.collaborative import (
    get_collaborative_recommendations
)

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)


@router.get("/{user_id}")
def get_recommendations(
    user_id: int,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    recommendations = get_collaborative_recommendations(
        db=db,
        user_id=user_id,
        limit=limit
    )

    return {
        "user_id": user_id,
        "algorithm": "Item-Based Collaborative Filtering",
        "total": len(recommendations),
        "recommendations": recommendations
    }
