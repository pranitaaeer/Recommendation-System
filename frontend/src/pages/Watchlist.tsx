
import { useEffect, useState } from "react";
import { Bookmark, Trash2, Film, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useWatchlist } from "../context/WatchlistContext";
import { getMovies } from "../services/api";
import type { Movie } from "../types/movie";

const Watchlist = () => {
  const { watchlist, removeFromWatchlist } = useWatchlist();

  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMovies();
        setAllMovies(data);
      } catch (err) {
        console.error("Failed to fetch watchlist movies:", err);
        setError("Unable to load your saved movies.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const savedMovies = allMovies.filter((movie) =>
    watchlist.includes(movie.id)
  );

  return (
    <main className="p-8 lg:p-10">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-10">
        <div>
          <p className="text-violet-400 text-sm font-semibold mb-2">
            YOUR COLLECTION
          </p>

          <h1 className="text-3xl font-bold">My Watchlist</h1>

          <p className="text-gray-500 mt-2">
            Your personally saved movies.
          </p>
        </div>

        <div className="bg-violet-600/10 border border-violet-500/20 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Bookmark className="text-violet-400" />

            <div>
              <p className="text-2xl font-bold">
                {watchlist.length}
              </p>
              <p className="text-xs text-gray-500">
                Saved Movies
              </p>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="py-20 text-center">
          <Loader2
            size={40}
            className="mx-auto mb-4 animate-spin text-violet-500"
          />
          <p className="text-gray-400">Loading your watchlist...</p>
        </div>
      )}

      {!loading && error && (
        <div className="py-20 text-center">
          <Film size={40} className="mx-auto mb-4 text-red-400" />
          <p className="text-gray-400">{error}</p>
        </div>
      )}

      {!loading && !error && savedMovies.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {savedMovies.map((movie) => (
            <div key={movie.id} className="group">
              <Link to={`/movie/${movie.id}`}>
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171722]">
                  {movie.image ? (
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-500">
                      <Film size={35} />
                    </div>
                  )}
                </div>
              </Link>

              <div className="flex justify-between items-start gap-2 mt-3">
                <div className="min-w-0">
                  <Link to={`/movie/${movie.id}`}>
                    <h3 className="font-semibold truncate hover:text-violet-400">
                      {movie.title}
                    </h3>
                  </Link>

                  <p className="text-sm text-gray-500 mt-1">
                    {movie.year || "Year unavailable"} · {movie.genre}
                  </p>
                </div>

                <button
                  onClick={() => removeFromWatchlist(movie.id)}
                  aria-label={`Remove ${movie.title}`}
                  className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && savedMovies.length === 0 && (
        <div className="min-h-[400px] flex flex-col items-center justify-center text-center bg-[#11111a] rounded-2xl border border-white/5 p-8">
          <div className="p-5 rounded-full bg-violet-600/10 mb-5">
            <Film size={38} className="text-violet-400" />
          </div>

          <h2 className="text-xl font-bold">
            Your watchlist is empty
          </h2>

          <p className="text-gray-500 mt-2 max-w-sm">
            You haven't saved any movies yet.
            Explore movies and add your favourites here.
          </p>

          <Link
            to="/discover"
            className="mt-6 px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-xl font-semibold transition"
          >
            Discover Movies
          </Link>
        </div>
      )}
    </main>
  );
};

export default Watchlist;
