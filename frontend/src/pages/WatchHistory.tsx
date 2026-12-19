
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Film, Clock, Loader2, Star } from "lucide-react";

import { getWatchHistory } from "../services/api";
import type { Movie } from "../types/movie";

const WatchHistory = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getWatchHistory();
        setMovies(data);
      } catch (err) {
        console.error("Failed to fetch watch history:", err);
        setError("Unable to load watch history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <main className="p-10 text-center">
        <Loader2
          size={40}
          className="mx-auto mb-4 animate-spin text-violet-500"
        />
        <p className="text-gray-400">Loading watch history...</p>
      </main>
    );
  }

  return (
    <main className="p-8 lg:p-10">
      <div className="flex items-center gap-3 mb-8">
        <Clock size={30} className="text-violet-400" />
        <div>
          <h1 className="text-3xl font-bold">Watch History</h1>
          <p className="text-gray-400 mt-1">
            Movies you have watched
          </p>
        </div>
      </div>

      {error ? (
        <p className="text-red-400">{error}</p>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <Film
            size={55}
            className="mx-auto text-gray-600 mb-4"
          />
          <h2 className="text-xl font-semibold">
            No watch history yet
          </h2>
          <p className="text-gray-400 mt-2">
            Start watching movies to see them here.
          </p>
          <Link
            to="/discover"
            className="inline-block mt-5 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500"
          >
            Explore Movies
          </Link>
        </div>
      ) : (
        <>
          <p className="text-gray-400 mb-6">
            {movies.length} movies watched
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {movies.map((movie, index) => (
              <Link
                to={`/movie/${movie.id}`}
                key={`${movie.id}-${index}`}
                className="group"
              >
                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#171722]">
                  {movie.image ? (
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <Film size={35} className="text-gray-500" />
                    </div>
                  )}
                </div>

                <h3 className="font-semibold mt-3 line-clamp-2 group-hover:text-violet-400">
                  {movie.title}
                </h3>

                <p className="text-sm text-gray-400 mt-1">
                  {movie.genre}
                </p>

                <p className="flex items-center gap-1 text-yellow-400 text-sm mt-2">
                  <Star size={14} fill="currentColor" />
                  {movie.rating.toFixed(1)}/10
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
};

export default WatchHistory;
