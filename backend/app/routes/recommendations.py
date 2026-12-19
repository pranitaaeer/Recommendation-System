
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.db import get_db

from app.services.collaborative import (
    get_collaborative_recommendations
)

from app.services.svd import (
    get_svd_recommendations
)

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)


# Item-Based Collaborative Filtering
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


# SVD Matrix Factorization
@router.get("/svd/{user_id}")
def get_svd_recommendations_route(
    user_id: int,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    recommendations = get_svd_recommendations(
        db=db,
        user_id=user_id,
        limit=limit
    )

    return {
        "user_id": user_id,
        "algorithm": "SVD Matrix Factorization",
        "total": len(recommendations),
        "recommendations": recommendations
    }
