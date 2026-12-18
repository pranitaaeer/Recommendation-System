
import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, Film, Loader2 } from "lucide-react";
import Hero from "../components/Hero";
import MovieCard from "../components/MovieCard";
import { useWatchlist } from "../context/WatchlistContext";
import { getMovies } from "../services/api";
import type { Movie } from "../types/movie";

const Home = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToWatchlist, isInWatchlist } = useWatchlist();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMovies();
        setMovies(data);
      } catch (err) {
        console.error("Failed to fetch home movies:", err);
        setError("Unable to load movies. Please check your backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Temporary popular-movie sections.
  // Personalized recommendations will be added later.
  const recommendedMovies = movies.slice(0, 5);
  const trendingMovies = movies.slice(5, 15);

  return (
    <div className="min-h-screen space-y-10 bg-slate-950 p-6 text-white md:p-8">

      {/* Hero Section */}
      <Hero />

      {loading && (
        <div className="py-16 text-center">
          <Loader2
            size={40}
            className="mx-auto mb-4 animate-spin text-violet-500"
          />
          <p className="text-gray-400">Loading movies...</p>
        </div>
      )}

      {!loading && error && (
        <div className="py-16 text-center">
          <Film size={40} className="mx-auto mb-4 text-red-400" />
          <h2 className="text-xl font-semibold">Unable to load movies</h2>
          <p className="mt-2 text-gray-400">{error}</p>
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <div className="py-16 text-center">
          <Film size={40} className="mx-auto mb-4 text-gray-500" />
          <h2 className="text-xl font-semibold">No movies available</h2>
          <p className="mt-2 text-gray-400">
            Sync movies from the backend to get started.
          </p>
        </div>
      )}

      {!loading && !error && movies.length > 0 && (
        <>
          {/* Recommended Movies */}
          <section>
            <div className="mb-6">
              <div className="mb-2 flex items-center gap-2">
                <Sparkles className="text-purple-400" size={22} />
                <h2 className="text-2xl font-bold">
                  Recommended For You
                </h2>
              </div>

              <p className="text-sm text-gray-400">
                Popular picks to get you started
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {recommendedMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onAddToWatchlist={addToWatchlist}
                  isSaved={isInWatchlist(movie.id)}
                />
              ))}
            </div>
          </section>

          {/* Trending Movies */}
          {trendingMovies.length > 0 && (
            <section>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2">
                  <TrendingUp className="text-purple-400" size={22} />
                  <h2 className="text-2xl font-bold">
                    Trending Movies
                  </h2>
                </div>

                <p className="text-sm text-gray-400">
                  More popular movies to explore
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {trendingMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onAddToWatchlist={addToWatchlist}
                    isSaved={isInWatchlist(movie.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
