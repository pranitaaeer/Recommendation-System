
import { Star, Plus, Check, Film } from "lucide-react";
import { Link } from "react-router-dom";
import type { Movie } from "../types/movie";

interface MovieCardProps {
  movie: Movie;
  onAddToWatchlist?: (movieId: number) => void;
  isSaved?: boolean;
}

const MovieCard = ({
  movie,
  onAddToWatchlist,
  isSaved = false,
}: MovieCardProps) => {
  return (
    <div className="group min-w-0">
      {/* Movie Poster */}
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#1a1a25]">

        <Link to={`/movie/${movie.id}`} className="block h-full w-full">
          {movie.image ? (
            <img
              src={movie.image}
              alt={movie.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-500">
              <Film size={40} />
              <span className="text-sm">No Poster Available</span>
            </div>
          )}
        </Link>

        {/* Watchlist Button */}
        <button
          onClick={() => onAddToWatchlist?.(movie.id)}
          aria-label={
            isSaved
              ? `${movie.title} is in watchlist`
              : `Add ${movie.title} to watchlist`
          }
          className="absolute right-3 top-3 rounded-full bg-black/70 p-2 transition hover:bg-violet-600"
        >
          {isSaved ? (
            <Check size={18} className="text-violet-300" />
          ) : (
            <Plus size={18} className="text-white" />
          )}
        </button>

        {/* Rating */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-sm">
          <Star size={15} fill="#facc15" color="#facc15" />
          <span className="text-white">
            {movie.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Movie Information */}
      <Link to={`/movie/${movie.id}`}>
        <h3 className="mt-3 truncate font-semibold text-white transition hover:text-violet-400">
          {movie.title}
        </h3>
      </Link>

      <p className="mt-1 truncate text-sm text-gray-500">
        {movie.year || "Release date unavailable"} · {movie.genre}
      </p>
    </div>
  );
};

export default MovieCard;
