
import numpy as np
from sqlalchemy.orm import Session

from app.models.movielens import MovieLensMovie, MovieLensRating
from app.models.user_rating import UserRating
from app.models.watch_history import WatchHistory
from app.models.movie import Movie
from app.models.search_history import SearchHistory


def get_svd_recommendations(
    db: Session,
    user_id: int,
    limit: int = 10,
    factors: int = 20,
    epochs: int = 20,
    learning_rate: float = 0.005,
    regularization: float = 0.02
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

    # 3. Remove duplicate ratings
    # Latest frontend rating takes priority
    unique_ratings = {}

    for rating in ratings_data:
        key = (rating["user_id"], rating["movie_id"])
        unique_ratings[key] = rating["rating"]

    ratings_data = [
        {
            "user_id": key[0],
            "movie_id": key[1],
            "rating": value
        }
        for key, value in unique_ratings.items()
    ]

    # 4. Create user and movie mappings
    users = sorted({
        r["user_id"] for r in ratings_data
    })

    movies = sorted({
        r["movie_id"] for r in ratings_data
    })

    user_map = {
        uid: i for i, uid in enumerate(users)
    }

    movie_map = {
        mid: i for i, mid in enumerate(movies)
    }

    if user_id not in user_map:
        return []

    user_indices = np.array([
        user_map[r["user_id"]]
        for r in ratings_data
    ])

    movie_indices = np.array([
        movie_map[r["movie_id"]]
        for r in ratings_data
    ])

    rating_values = np.array([
        r["rating"] for r in ratings_data
    ], dtype=float)

    global_mean = float(np.mean(rating_values))

    num_users = len(users)
    num_movies = len(movies)

    # 5. Initialize latent factors
    rng = np.random.default_rng(42)

    user_factors = rng.normal(
        0, 0.1, (num_users, factors)
    )

    movie_factors = rng.normal(
        0, 0.1, (num_movies, factors)
    )

    user_bias = np.zeros(num_users)
    movie_bias = np.zeros(num_movies)

    # 6. Train Matrix Factorization using SGD
    for epoch in range(epochs):
        order = rng.permutation(len(rating_values))

        for idx in order:
            u = user_indices[idx]
            m = movie_indices[idx]
            actual = rating_values[idx]

            prediction = (
                global_mean
                + user_bias[u]
                + movie_bias[m]
                + np.dot(user_factors[u], movie_factors[m])
            )

            error = actual - prediction

            old_user_factors = user_factors[u].copy()

            user_bias[u] += learning_rate * (
                error - regularization * user_bias[u]
            )

            movie_bias[m] += learning_rate * (
                error - regularization * movie_bias[m]
            )

            user_factors[u] += learning_rate * (
                error * movie_factors[m]
                - regularization * user_factors[u]
            )

            movie_factors[m] += learning_rate * (
                error * old_user_factors
                - regularization * movie_factors[m]
            )

    # 7. Predict ratings for selected user
    target_user = user_map[user_id]

    predictions = (
        global_mean
        + user_bias[target_user]
        + movie_bias
        + movie_factors @ user_factors[target_user]
    )

    # 8. Fetch user's Watch History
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

    # 9. Collect watched movie genres
    watched_genres = set()

    for movie in watch_history:
        if movie.genre:
            genres = movie.genre.replace(",", "|").split("|")

            watched_genres.update(
                genre.strip().lower()
                for genre in genres
                if genre.strip()
            )

    # 10. Fetch user's Search History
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

    # 11. Combine watched and searched preferences
    preferred_genres = watched_genres.union(searched_genres)

    # 12. Fetch MovieLens movie records
    movie_records = db.query(MovieLensMovie).filter(
        MovieLensMovie.movie_id.in_(movies)
    ).all()

    movie_lookup = {
        movie.movie_id: movie
        for movie in movie_records
    }

    # 13. Apply genre-based personalization boost
    final_scores = predictions.copy()

    if preferred_genres:
        for index, movie_id in enumerate(movies):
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

                final_scores[index] += 0.5 * genre_similarity

    # 14. Exclude already-rated and watched movies
    rated_movie_ids = {
        r["movie_id"]
        for r in ratings_data
        if r["user_id"] == user_id
    }

    candidate_indices = [
        i
        for i, movie_id in enumerate(movies)
        if (
            movie_id not in rated_movie_ids
            and movie_lookup.get(movie_id) is not None
            and movie_lookup[movie_id].tmdb_id not in watched_tmdb_ids
        )
    ]

    # 15. Rank recommendations using personalized scores
    ranked_indices = sorted(
        candidate_indices,
        key=lambda i: final_scores[i],
        reverse=True
    )[:limit]

    # 16. Build final response
    recommendations = []

    for index in ranked_indices:
        movie_id = movies[index]
        movie = movie_lookup.get(movie_id)

        if movie:
            recommendations.append({
                "movie_id": movie_id,
                "title": movie.title,
                "genres": movie.genres,
                "tmdb_id": movie.tmdb_id,
                "predicted_rating": round(
                    float(np.clip(predictions[index], 0.5, 5.0)),
                    2
                )
            })

    return recommendations
