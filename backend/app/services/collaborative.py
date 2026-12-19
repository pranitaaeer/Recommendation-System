
import numpy as np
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

    # Create user-item rating matrix
    matrix = ratings_df.pivot(
        index="user_id",
        columns="movie_id",
        values="rating"
    ).fillna(0)

    if user_id not in matrix.index:
        return []

    # Convert into item-user matrix
    item_matrix = matrix.to_numpy(dtype=float).T

    # Normalize movie vectors
    norms = np.linalg.norm(item_matrix, axis=1)
    norms[norms == 0] = 1

    normalized = item_matrix / norms[:, None]

    # Get current user's ratings
    user_ratings = matrix.loc[user_id].to_numpy(dtype=float)

    rated_indices = np.flatnonzero(user_ratings > 0)

    if len(rated_indices) == 0:
        return []

    rated_values = user_ratings[rated_indices]

    # Calculate similarity only against movies rated by this user
    similarities = normalized @ normalized[rated_indices].T

    # Weighted recommendation scores
    weighted_scores = similarities @ rated_values
    similarity_totals = similarities.sum(axis=1)

    scores = np.divide(
        weighted_scores,
        similarity_totals,
        out=np.zeros_like(weighted_scores),
        where=similarity_totals > 0
    )

    # Exclude movies already rated by the user
    scores[rated_indices] = 0

    # Keep only movies with positive recommendation scores
    candidate_indices = np.flatnonzero(scores > 0)

    if len(candidate_indices) == 0:
        return []

    # Sort by recommendation score
    ranked_indices = candidate_indices[
        np.argsort(scores[candidate_indices])[::-1]
    ][:limit]

    movie_ids = [
        int(matrix.columns[index])
        for index in ranked_indices
    ]

    movies = db.query(MovieLensMovie).filter(
        MovieLensMovie.movie_id.in_(movie_ids)
    ).all()

    movie_lookup = {
        movie.movie_id: movie
        for movie in movies
    }

    recommendations = []

    for index in ranked_indices:
        movie_id = int(matrix.columns[index])
        movie = movie_lookup.get(movie_id)

        if movie:
            recommendations.append({
                "movie_id": movie_id,
                "title": movie.title,
                "genres": movie.genres,
                "tmdb_id": movie.tmdb_id,
                "recommendation_score": round(float(scores[index]), 4)
            })

    return recommendations
