
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getMovieById,
  addToWatchHistory,
  submitMovieRating,
  getMovieRating,
} from "../services/api";

import {
  ArrowLeft,
  Star,
  Bookmark,
  BookmarkCheck,
  Film,
  Loader2,
} from "lucide-react";

import { useWatchlist } from "../context/WatchlistContext";
import type { Movie } from "../types/movie";

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [watched, setWatched] = useState(false);
  const [savingHistory, setSavingHistory] = useState(false);

  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [savingRating, setSavingRating] = useState(false);
  const [ratingMessage, setRatingMessage] = useState("");

  const {
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
  } = useWatchlist();

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id || !Number.isFinite(Number(id))) {
        setError("Invalid movie ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const movieId = Number(id);

        const data = await getMovieById(movieId);
        setMovie(data);

        const ratingData = await getMovieRating(movieId);
        setUserRating(ratingData.rating ?? 0);
      } catch (err) {
        console.error("Failed to fetch movie details:", err);
        setError("Unable to find this movie.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <main className="p-10 text-center">
        <Loader2
          size={40}
          className="mx-auto mb-4 animate-spin text-violet-500"
        />
        <p className="text-gray-400">
          Loading movie details...
        </p>
      </main>
    );
  }

  if (error || !movie) {
    return (
      <main className="p-10">
        <h1 className="text-2xl font-bold">
          {error || "Movie not found"}
        </h1>

        <Link
          to="/discover"
          className="text-violet-400 mt-4 inline-block"
        >
          Back to Discover
        </Link>
      </main>
    );
  }

  const saved = isInWatchlist(movie.id);

  const handleMarkAsWatched = async () => {
    try {
      setSavingHistory(true);
      await addToWatchHistory(movie.id);
      setWatched(true);
    } catch (error) {
      console.error("Failed to save watch history:", error);
    } finally {
      setSavingHistory(false);
    }
  };

  const handleSubmitRating = async () => {
    if (userRating < 0.5) return;

    try {
      setSavingRating(true);
      setRatingMessage("");

      await submitMovieRating(movie.id, userRating);

      setRatingMessage("Your rating has been saved!");
    } catch (error) {
      console.error("Failed to submit rating:", error);
      setRatingMessage("Unable to save rating. Please try again.");
    } finally {
      setSavingRating(false);
    }
  };

  return (
    <main className="p-8 lg:p-10">
      <Link
        to="/discover"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back to Discover
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10">
        <div>
          {movie.image ? (
            <img
              src={movie.image}
              alt={movie.title}
              className="w-full max-w-75 rounded-2xl shadow-2xl"
            />
          ) : (
            <div className="w-full max-w-75 aspect-2/3 bg-[#171722] rounded-2xl flex items-center justify-center">
              <Film size={45} className="text-gray-500" />
            </div>
          )}
        </div>

        <div className="py-2">
          <span className="text-violet-400 text-sm font-semibold uppercase">
            Movie Details
          </span>

          <h1 className="text-4xl lg:text-5xl font-bold mt-3 mb-5">
            {movie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-400 mb-6">
            <span>{movie.year || "Year unavailable"}</span>

            <span className="bg-white/10 px-3 py-1 rounded-full text-sm">
              {movie.genre || "Genre unavailable"}
            </span>

            <span className="flex items-center gap-1 text-yellow-400">
              <Star size={17} fill="currentColor" />
              {movie.rating.toFixed(1)}/10
            </span>
          </div>

          <h2 className="text-lg font-semibold mb-3">
            Overview
          </h2>

          <p className="text-gray-400 leading-8 max-w-2xl">
            {movie.description || "No overview available for this movie."}
          </p>

          {movie.originalLanguage && (
            <p className="text-gray-400 mt-5">
              Original Language:{" "}
              <span className="text-violet-400 uppercase">
                {movie.originalLanguage}
              </span>
            </p>
          )}

          {movie.voteCount !== undefined && (
            <p className="text-gray-400 mt-2">
              Votes: {movie.voteCount.toLocaleString()}
            </p>
          )}

          {/* Personal Rating */}
          <div className="mt-8 p-5 rounded-2xl bg-[#171722] border border-white/10 max-w-md">
            <h2 className="text-lg font-semibold mb-2">
              Rate This Movie
            </h2>

            <p className="text-gray-400 text-sm mb-4">
              How much did you like this movie?
            </p>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <div key={star} className="flex">
                  {[0.5, 1].map((fraction) => {
                    const value = star - 1 + fraction;
                    const activeRating =
                      hoverRating || userRating;

                    const filled = activeRating >= value;

                    return (
                      <button
                        key={value}
                        type="button"
                        disabled={savingRating}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setUserRating(value)}
                        className="p-0.5 text-yellow-400 disabled:opacity-50"
                        aria-label={`Rate ${value} stars`}
                      >
                        <Star
                          size={25}
                          fill={filled ? "currentColor" : "none"}
                          strokeWidth={1.8}
                        />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <p className="text-sm text-gray-300 mt-3">
              {userRating > 0
                ? `Your rating: ${userRating}/5`
                : "Select your rating"}
            </p>

            <button
              onClick={handleSubmitRating}
              disabled={userRating === 0 || savingRating}
              className="mt-4 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingRating
                ? "Saving..."
                : "Submit Rating"}
            </button>

            {ratingMessage && (
              <p className="text-sm text-violet-300 mt-3">
                {ratingMessage}
              </p>
            )}
          </div>

          {/* Watchlist and History */}
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() =>
                saved
                  ? removeFromWatchlist(movie.id)
                  : addToWatchlist(movie.id)
              }
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 transition font-semibold"
            >
              {saved ? (
                <>
                  <BookmarkCheck size={19} />
                  Remove from Watchlist
                </>
              ) : (
                <>
                  <Bookmark size={19} />
                  Add to Watchlist
                </>
              )}
            </button>

            <button
              onClick={handleMarkAsWatched}
              disabled={watched || savingHistory}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-violet-500 text-violet-300 hover:bg-violet-500/10 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingHistory ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Saving...
                </>
              ) : watched ? (
                "✓ Watched"
              ) : (
                <>
                  <Film size={19} />
                  Mark as Watched
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MovieDetails;
