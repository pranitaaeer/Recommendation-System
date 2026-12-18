
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.services.movielens import import_movielens_data

router = APIRouter(
    prefix="/movielens",
    tags=["MovieLens"]
)


@router.post("/import")
def import_dataset(db: Session = Depends(get_db)):
    try:
        return import_movielens_data(db)
    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
