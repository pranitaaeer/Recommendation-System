
from fastapi import FastAPI

from app.database.db import engine, Base
from app.models.movie import Movie
from app.routes.movies import router as movie_router
from app.routes.watch_history import router as watch_history_router
from fastapi.middleware.cors import CORSMiddleware
from app.models.watch_history import WatchHistory
from app.models.movielens import MovieLensMovie, MovieLensRating
from app.routes.movielens import router as movielens_router
from app.routes.recommendations import router as recommendations_router
from app.models.user_rating import UserRating
from app.routes.ratings import router as ratings_router
from app.models.search_history import SearchHistory
from app.routes.search_history import router as search_history_router

app = FastAPI(
    title="CineMatch API",
    description="Movie Recommendation System API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","https://frontend-nv6n.vercel.app/"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(movie_router)
app.include_router(watch_history_router)
app.include_router(movielens_router)
app.include_router(recommendations_router)
app.include_router(ratings_router)
app.include_router(search_history_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to CineMatch API!",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
