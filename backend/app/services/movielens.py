
import pandas as pd
from pathlib import Path
from sqlalchemy.orm import Session

from app.models.movielens import MovieLensMovie, MovieLensRating

DATASET_DIR = Path(__file__).resolve().parents[2] / "datasets"

def import_movielens_data(db: Session):
    movies_file = DATASET_DIR / "movies.csv"
    ratings_file = DATASET_DIR / "ratings.csv"
    links_file = DATASET_DIR / "links.csv"

    for file in [movies_file, ratings_file, links_file]:
        if not file.exists():
            raise FileNotFoundError(f"Missing dataset file: {file.name}")

    movies_df = pd.read_csv(movies_file)
    ratings_df = pd.read_csv(ratings_file)
    links_df = pd.read_csv(links_file)

    links_df = links_df[["movieId", "tmdbId"]]

    movies_df = movies_df.merge(
        links_df,
        on="movieId",
        how="left"
    )

    existing_movies = {
        movie.movie_id: movie
        for movie in db.query(MovieLensMovie).all()
    }

    for _, row in movies_df.iterrows():
        movie_id = int(row["movieId"])
        tmdb_value = row["tmdbId"]

        movie_data = {
            "title": str(row["title"]),
            "genres": str(row["genres"]),
            "tmdb_id": (
                int(tmdb_value)
                if pd.notna(tmdb_value)
                else None
            )
        }

        if movie_id in existing_movies:
            movie = existing_movies[movie_id]
            movie.title = movie_data["title"]
            movie.genres = movie_data["genres"]
            movie.tmdb_id = movie_data["tmdb_id"]
        else:
            db.add(
                MovieLensMovie(
                    movie_id=movie_id,
                    **movie_data
                )
            )

    db.flush()

    existing_ratings = {
        (rating.user_id, rating.movie_id)
        for rating in db.query(
            MovieLensRating.user_id,
            MovieLensRating.movie_id
        ).all()
    }

    batch = []

    for _, row in ratings_df.iterrows():
        user_id = int(row["userId"])
        movie_id = int(row["movieId"])

        if (user_id, movie_id) in existing_ratings:
            continue

        batch.append(
            MovieLensRating(
                user_id=user_id,
                movie_id=movie_id,
                rating=float(row["rating"])
            )
        )

    db.add_all(batch)
    db.commit()

    return {
        "movies_imported": len(movies_df),
        "ratings_imported": len(batch),
        "message": "MovieLens dataset imported successfully"
    }
