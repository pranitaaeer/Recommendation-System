
import pandas as pd
from sqlalchemy.orm import Session

from app.models.movielens import MovieLensMovie, MovieLensRating


def get_collaborative_recommendations(
    db: Session,
    user_id: int,
    limit: int = 10
):
    ratings = db.query(MovieLensRating).all()

    if not ratings:
        return []

    ratings_df = pd.DataFrame([
        {
            "user_id": r.user_id,
            "movie_id": r.movie_id,
            "rating": r.rating
        }
        for r in ratings
    ])

    # User-item rating matrix
    matrix = ratings_df.pivot(
        index="user_id",
        columns="movie_id",
        values="rating"
    ).fillna(0)

    if user_id not in matrix.index:
        return []

    # Item-item cosine similarity using NumPy
    item_matrix = matrix.to_numpy().T

    norms = (item_matrix ** 2).sum(axis=1) ** 0.5
    norms[norms == 0] = 1

    normalized = item_matrix / norms[:, None]

    similarity = normalized @ normalized.T

    user_ratings = matrix.loc[user_id]
    rated_movies = user_ratings[user_ratings > 0]

    if rated_movies.empty:
        return []

    scores = {}

    for movie_id, rating in rated_movies.items():
        index = matrix.columns.get_loc(movie_id)

        similarities = similarity[index]

        for candidate_index, sim in enumerate(similarities):
            candidate_id = matrix.columns[candidate_index]

            if candidate_id in rated_movies.index:
                continue

            if sim <= 0:
                continue

            scores[candidate_id] = (
                scores.get(candidate_id, 0)
                + float(sim) * float(rating)
            )

    ranked = sorted(
        scores.items(),
        key=lambda item: item[1],
        reverse=True
    )[:limit]

    movie_ids = [movie_id for movie_id, score in ranked]

    movies = db.query(MovieLensMovie).filter(
        MovieLensMovie.movie_id.in_(movie_ids)
    ).all()

    movie_lookup = {
        movie.movie_id: movie
        for movie in movies
    }

    return [
        {
            "movie_id": movie_id,
            "title": movie_lookup[movie_id].title,
            "genres": movie_lookup[movie_id].genres,
            "tmdb_id": movie_lookup[movie_id].tmdb_id,
            "recommendation_score": round(score, 4)
        }
        for movie_id, score in ranked
        if movie_id in movie_lookup
    ]
