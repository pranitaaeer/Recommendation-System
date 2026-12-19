
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.search_history import SearchHistory

router = APIRouter(
    prefix="/search-history",
    tags=["Search History"]
)

DEMO_USER_ID = 1


@router.post("/")
def save_search(
    query: str,
    db: Session = Depends(get_db)
):
    query = query.strip()

    if not query:
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty"
        )

    if len(query) > 255:
        raise HTTPException(
            status_code=400,
            detail="Search query is too long"
        )

    search = SearchHistory(
        user_id=DEMO_USER_ID,
        query=query
    )

    db.add(search)
    db.commit()
    db.refresh(search)

    return {
        "message": "Search saved successfully",
        "search": {
            "id": search.id,
            "query": search.query,
            "searched_at": search.searched_at
        }
    }


@router.get("/")
def get_search_history(
    db: Session = Depends(get_db)
):
    searches = (
        db.query(SearchHistory)
        .filter(SearchHistory.user_id == DEMO_USER_ID)
        .order_by(SearchHistory.searched_at.desc())
        .limit(50)
        .all()
    )

    return {
        "user_id": DEMO_USER_ID,
        "total": len(searches),
        "searches": [
            {
                "id": search.id,
                "query": search.query,
                "searched_at": search.searched_at
            }
            for search in searches
        ]
    }
