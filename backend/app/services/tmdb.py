
import os
from datetime import date

import httpx
from dotenv import load_dotenv
from sqlalchemy.orm import Session

from app.models.movie import Movie
from app.services.genres import get_genre_names

load_dotenv()

TMDB_API_TOKEN = os.getenv("TMDB_API_TOKEN")
TMDB_BASE_URL = "https://api.themoviedb.org/3"


def get_headers():
    if not TMDB_API_TOKEN:
        raise ValueError("TMDB_API_TOKEN is missing in .env")

    return {
        "Authorization": f"Bearer {TMDB_API_TOKEN}",
        "accept": "application/json",
    }


async def fetch_movies(language: str):
    params = {
        "with_original_language": language,
        "sort_by": "primary_release_date.desc",
        "primary_release_date.lte": date.today().isoformat(),
        "include_adult": "false",
        "page": 1,
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/discover/movie",
            headers=get_headers(),
            params=params,
        )
        response.raise_for_status()
        return response.json().get("results", [])


async def fetch_movie_details(tmdb_id: int):
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/{tmdb_id}",
            headers=get_headers(),
        )

        if response.status_code == 404:
            return None

        response.raise_for_status()
        return response.json()


def format_movie_data(item: dict):
    release_date = item.get("release_date") or None

    # Discover API returns genre_ids; details API returns genres objects.
    genre_ids = item.get("genre_ids")

    if genre_ids is None:
        genre_ids = [
            genre["id"]
            for genre in item.get("genres", [])
        ]

    return {
        "title": item.get("title"),
        "original_title": item.get("original_title"),
        "original_language": item.get("original_language"),
        "genre": ",".join(get_genre_names(genre_ids)),
        "release_date": release_date,
        "release_year": (
            int(release_date[:4]) if release_date else None
        ),
        "rating": item.get("vote_average", 0.0),
        "vote_count": item.get("vote_count", 0),
        "popularity": item.get("popularity", 0.0),
        "poster": (
            f"https://image.tmdb.org/t/p/w500{item['poster_path']}"
            if item.get("poster_path") else None
        ),
        "backdrop": (
            f"https://image.tmdb.org/t/p/original{item['backdrop_path']}"
            if item.get("backdrop_path") else None
        ),
        "overview": item.get("overview"),
    }


async def get_or_fetch_movie(db: Session, tmdb_id: int):
    movie = db.query(Movie).filter(
        Movie.tmdb_id == tmdb_id
    ).first()

    if movie:
        return movie

    item = await fetch_movie_details(tmdb_id)

    if not item:
        return None

    movie = Movie(
        tmdb_id=tmdb_id,
        **format_movie_data(item)
    )

    db.add(movie)
    db.commit()
    db.refresh(movie)

    return movie


async def sync_movies(db: Session):
    languages = ["hi", "gu", "ta", "mr", "en"]
    total_saved = 0

    for language in languages:
        movies = await fetch_movies(language)

        for item in movies:
            tmdb_id = item.get("id")

            if not tmdb_id or not item.get("title"):
                continue

            movie = db.query(Movie).filter(
                Movie.tmdb_id == tmdb_id
            ).first()

            movie_data = format_movie_data(item)

            if movie:
                for key, value in movie_data.items():
                    setattr(movie, key, value)
            else:
                movie = Movie(
                    tmdb_id=tmdb_id,
                    **movie_data
                )
                db.add(movie)

            total_saved += 1

    db.commit()

    return {
        "message": "Movies synced successfully",
        "total_movies_processed": total_saved,
    }
