
import numpy as np
from sqlalchemy.orm import Session

from app.models.movielens import MovieLensMovie, MovieLensRating


def get_svd_recommendations(
    db: Session,
    user_id: int,
    limit: int = 10,
    factors: int = 20,
    epochs: int = 20,
    learning_rate: float = 0.005,
    regularization: float = 0.02
):
    ratings = db.query(MovieLensRating).all()

    if not ratings:
        return []

    users = sorted(set(r.user_id for r in ratings))
    movies = sorted(set(r.movie_id for r in ratings))

    user_map = {uid: i for i, uid in enumerate(users)}
    movie_map = {mid: i for i, mid in enumerate(movies)}

    if user_id not in user_map:
        return []

    # Prepare rating data
    user_indices = np.array([
        user_map[r.user_id] for r in ratings
    ])

    movie_indices = np.array([
        movie_map[r.movie_id] for r in ratings
    ])

    rating_values = np.array([
        r.rating for r in ratings
    ], dtype=float)

    global_mean = float(np.mean(rating_values))

    num_users = len(users)
    num_movies = len(movies)

    # Initialize latent factors
    rng = np.random.default_rng(42)

    user_factors = rng.normal(
        0, 0.1, (num_users, factors)
    )

    movie_factors = rng.normal(
        0, 0.1, (num_movies, factors)
    )

    user_bias = np.zeros(num_users)
    movie_bias = np.zeros(num_movies)

    # Train matrix factorization using SGD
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

    # Predict ratings for the selected user
    target_user = user_map[user_id]

    predictions = (
        global_mean
        + user_bias[target_user]
        + movie_bias
        + movie_factors @ user_factors[target_user]
    )

    # Exclude movies already rated by this user
    rated_movie_indices = set(
        user_indices[user_indices == target_user]
        * 0
    )

    rated_movie_ids = {
        ratings[i].movie_id
        for i in range(len(ratings))
        if ratings[i].user_id == user_id
    }

    candidate_indices = [
        i for i, movie_id in enumerate(movies)
        if movie_id not in rated_movie_ids
    ]

    ranked_indices = sorted(
        candidate_indices,
        key=lambda i: predictions[i],
        reverse=True
    )[:limit]

    recommended_ids = [
        movies[i] for i in ranked_indices
    ]

    movie_records = db.query(MovieLensMovie).filter(
        MovieLensMovie.movie_id.in_(recommended_ids)
    ).all()

    movie_lookup = {
        movie.movie_id: movie
        for movie in movie_records
    }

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
