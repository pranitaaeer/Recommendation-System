
import axios from "axios";
import type { Movie } from "../types/movie";

const API = axios.create({
  baseURL: "https://recommendation-system-9gwr.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

const formatMovie = (data: any): Movie => ({
  id: data.tmdb_id,
  title: data.title,
  genre: data.genre || "Unknown",
  year: data.release_year || 0,
  rating: data.rating || 0,
  image: data.poster || "",
  description: data.overview || "",
  originalLanguage: data.original_language || "",
  originalTitle: data.original_title || "",
  backdrop: data.backdrop || "",
  voteCount: data.vote_count || 0,
  popularity: data.popularity || 0,
});

export const getMovies = async (params?: {
  language?: string;
  genre?: string;
  search?: string;
}): Promise<Movie[]> => {
  const response = await API.get("/movies/", { params });
  return response.data.map(formatMovie);
};

export const getMovieById = async (id: number): Promise<Movie> => {
  const response = await API.get(`/movies/${id}`);
  return formatMovie(response.data);
};

export const addToWatchHistory = async (movieId: number) => {
  const response = await API.post(`/watch-history/${movieId}`);
  return response.data;
};

export const getWatchHistory = async (): Promise<Movie[]> => {
  const response = await API.get("/watch-history/");

  return response.data.map((data: any) => ({
    id: data.id,
    title: data.title,
    genre: data.genre || "Unknown",
    year: 0,
    rating: data.rating || 0,
    image: data.poster || "",
  }));
};

export const submitMovieRating = async (
  movieId: number,
  rating: number
) => {
  const response = await API.post(
    `/ratings/${movieId}`,
    null,
    { params: { rating } }
  );

  return response.data;
};

export const getMovieRating = async (movieId: number) => {
  const response = await API.get(`/ratings/${movieId}`);
  return response.data;
};

// Recommendation response type
export interface Recommendation {
  movie_id: number;
  title: string;
  genres: string;
  tmdb_id: number | null;
  recommendation_score?: number;
  predicted_rating?: number;
}

export interface RecommendationResponse {
  user_id: number;
  algorithm: string;
  total: number;
  recommendations: Recommendation[];
}

// Item-Based Collaborative Filtering
export const getCollaborativeRecommendations = async (
  userId: number,
  limit: number = 10
): Promise<RecommendationResponse> => {
  const response = await API.get(
    `/recommendations/${userId}`,
    { params: { limit } }
  );

  return response.data;
};

// SVD Matrix Factorization
export const getSVDRecommendations = async (
  userId: number,
  limit: number = 10
): Promise<RecommendationResponse> => {
  const response = await API.get(
    `/recommendations/svd/${userId}`,
    { params: { limit } }
  );

  return response.data;
};


export const saveSearchHistory = async (query: string) => {
  const response = await API.post("/search-history/", null, {
    params: { query },
  });

  return response.data;
};

export const getSearchHistory = async () => {
  const response = await API.get("/search-history/");
  return response.data;
};

export default API;
