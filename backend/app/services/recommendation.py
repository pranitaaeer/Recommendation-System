
from sqlalchemy.orm import Session
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.models.movie import Movie


def get_similar_movies(db: Session, movie_id: int, limit: int = 10):
    movies = db.query(Movie).all()

    if not movies:
        return []

    # Find the selected movie
    selected_movie = next(
        (movie for movie in movies if movie.tmdb_id == movie_id),
        None
    )

    if not selected_movie:
        return None

    if len(movies) < 2:
        return []

    # Prepare movie features
    movie_features = []

    for movie in movies:
        features = " ".join([
            movie.title or "",
            movie.genre or "",
            movie.overview or "",
            movie.original_language or "",
        ])

        movie_features.append(features)

    # Convert text into numerical vectors
    vectorizer = TfidfVectorizer(stop_words="english")

    tfidf_matrix = vectorizer.fit_transform(movie_features)

    # Calculate cosine similarity
    similarity_matrix = cosine_similarity(tfidf_matrix)

    # Find selected movie index
    selected_index = next(
        index
        for index, movie in enumerate(movies)
        if movie.tmdb_id == movie_id
    )

    # Get similarity scores
    similarity_scores = list(
        enumerate(similarity_matrix[selected_index])
    )

    # Sort by highest similarity
    similarity_scores = sorted(
        similarity_scores,
        key=lambda item: item[1],
        reverse=True
    )

    # Exclude selected movie and get top recommendations
    recommendations = []

    for index, score in similarity_scores:
        if index == selected_index:
            continue

        movie = movies[index]

        recommendations.append({
            "movie": movie,
            "similarity_score": round(float(score), 4)
        })

        if len(recommendations) >= limit:
            break

    return recommendations
