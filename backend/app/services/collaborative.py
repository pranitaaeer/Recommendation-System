
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from app.models.movielens import MovieLensMovie, MovieLensRating
from app.models.user_rating import UserRating
from app.models.watch_history import WatchHistory
from app.models.movie import Movie
from app.models.search_history import SearchHistory


def get_collaborative_recommendations(
    db: Session,
    user_id: int,
    limit: int = 10
):
    # 1. Fetch MovieLens ratings
    ratings = db.query(MovieLensRating).all()

    ratings_data = [
        {
            "user_id": r.user_id,
            "movie_id": r.movie_id,
            "rating": float(r.rating)
        }
        for r in ratings
    ]

    # 2. Fetch frontend user ratings
    user_ratings = db.query(UserRating).filter(
        UserRating.user_id == user_id
    ).all()

    rated_tmdb_ids = {
        rating.tmdb_id for rating in user_ratings
    }

    if user_ratings:
        mapped_movies = db.query(MovieLensMovie).filter(
            MovieLensMovie.tmdb_id.in_(list(rated_tmdb_ids))
        ).all()

        tmdb_to_movielens = {
            int(movie.tmdb_id): movie.movie_id
            for movie in mapped_movies
            if movie.tmdb_id is not None
        }

        for rating in user_ratings:
            movie_id = tmdb_to_movielens.get(rating.tmdb_id)

            if movie_id is not None:
                ratings_data.append({
                    "user_id": user_id,
                    "movie_id": movie_id,
                    "rating": float(rating.rating)
                })

    if not ratings_data:
        return []

    # 3. Create user-item rating matrix
    ratings_df = pd.DataFrame(ratings_data)

    ratings_df = ratings_df.drop_duplicates(
        subset=["user_id", "movie_id"],
        keep="last"
    )

    matrix = ratings_df.pivot(
        index="user_id",
        columns="movie_id",
        values="rating"
    ).fillna(0)

    if user_id not in matrix.index:
        return []

    # 4. Item-Based Collaborative Filtering
    item_matrix = matrix.to_numpy(dtype=float).T

    norms = np.linalg.norm(item_matrix, axis=1)
    norms[norms == 0] = 1

    normalized = item_matrix / norms[:, None]

    current_user_ratings = matrix.loc[user_id].to_numpy(dtype=float)

    rated_indices = np.flatnonzero(current_user_ratings > 0)

    if len(rated_indices) == 0:
        return []

    rated_values = current_user_ratings[rated_indices]

    similarities = normalized @ normalized[rated_indices].T

    weighted_scores = similarities @ rated_values
    similarity_totals = similarities.sum(axis=1)

    scores = np.divide(
        weighted_scores,
        similarity_totals,
        out=np.zeros_like(weighted_scores),
        where=similarity_totals > 0
    )

    # 5. Fetch user's Watch History
    watch_history = (
        db.query(Movie)
        .join(
            WatchHistory,
            WatchHistory.movie_id == Movie.id
        )
        .filter(WatchHistory.user_id == user_id)
        .all()
    )

    watched_tmdb_ids = {
        movie.tmdb_id for movie in watch_history
    }

    # 6. Collect watched movie genres
    watched_genres = set()

    for movie in watch_history:
        if movie.genre:
            genres = movie.genre.replace(",", "|").split("|")

            watched_genres.update(
                genre.strip().lower()
                for genre in genres
                if genre.strip()
            )

    # 7. Fetch user's Search History
    search_history = (
        db.query(SearchHistory)
        .filter(SearchHistory.user_id == user_id)
        .order_by(SearchHistory.searched_at.desc())
        .limit(50)
        .all()
    )

    searched_genres = set()

    for search_item in search_history:
        query = search_item.query.strip()

        if not query:
            continue

        matching_movies = db.query(Movie).filter(
            Movie.title.ilike(f"%{query}%")
        ).limit(20).all()

        for movie in matching_movies:
            if movie.genre:
                genres = movie.genre.replace(",", "|").split("|")

                searched_genres.update(
                    genre.strip().lower()
                    for genre in genres
                    if genre.strip()
                )

    # 8. Combine watched and searched preferences
    preferred_genres = watched_genres.union(searched_genres)

    # 9. Fetch MovieLens movie records
    movie_ids = [
        int(movie_id) for movie_id in matrix.columns
    ]

    candidate_movies = db.query(MovieLensMovie).filter(
        MovieLensMovie.movie_id.in_(movie_ids)
    ).all()

    movie_lookup = {
        movie.movie_id: movie
        for movie in candidate_movies
    }

    # 10. Add genre-based personalization boost
    if preferred_genres:
        for index, movie_id in enumerate(movie_ids):
            movie = movie_lookup.get(movie_id)

            if not movie or not movie.genres:
                continue

            candidate_genres = {
                genre.strip().lower()
                for genre in movie.genres.split("|")
                if genre.strip()
            }

            if candidate_genres:
                common_genres = preferred_genres.intersection(
                    candidate_genres
                )

                genre_similarity = (
                    len(common_genres) / len(candidate_genres)
                )

                scores[index] += 0.5 * genre_similarity

    # 11. Exclude already-rated and watched movies
    for index, movie_id in enumerate(movie_ids):
        movie = movie_lookup.get(movie_id)

        if not movie:
            scores[index] = 0
            continue

        if movie.tmdb_id in rated_tmdb_ids:
            scores[index] = 0

        if movie.tmdb_id in watched_tmdb_ids:
            scores[index] = 0

    # 12. Rank recommendations
    candidate_indices = np.flatnonzero(scores > 0)

    if len(candidate_indices) == 0:
        return []

    ranked_indices = candidate_indices[
        np.argsort(scores[candidate_indices])[::-1]
    ][:limit]

    # 13. Build final response
    recommendations = []

    for index in ranked_indices:
        movie_id = movie_ids[index]
        movie = movie_lookup.get(movie_id)

        if movie:
            recommendations.append({
                "movie_id": movie_id,
                "title": movie.title,
                "genres": movie.genres,
                "tmdb_id": movie.tmdb_id,
                "recommendation_score": round(
                    float(scores[index]), 4
                )
            })

    return recommendations
