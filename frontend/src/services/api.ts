
import axios from "axios";
import type { Movie } from "../types/movie";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Convert backend movie response into frontend Movie format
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

// Get all movies with optional filters
export const getMovies = async (params?: {
  language?: string;
  genre?: string;
  search?: string;
}): Promise<Movie[]> => {
  const response = await API.get("/movies/", { params });

  return response.data.map(formatMovie);
};

// Get movie details
export const getMovieById = async (
  id: number
): Promise<Movie> => {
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


export default API;
