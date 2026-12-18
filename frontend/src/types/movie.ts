
export interface Movie {
  id: number; // TMDB movie ID
  title: string;
  genre: string;
  year: number;
  rating: number;
  image: string;
  description?: string;

  originalLanguage?: string;
  originalTitle?: string;
  backdrop?: string;
  voteCount?: number;
  popularity?: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  favoriteGenres: string[];
}

export interface UserRating {
  userId: number;
  movieId: number;
  rating: number;
}

export interface Recommendation {
  movie: Movie;
  score: number;
}
