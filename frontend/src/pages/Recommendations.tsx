
import { useEffect, useState } from "react";
import { Sparkles, BrainCircuit, RefreshCw } from "lucide-react";
import {
  getCollaborativeRecommendations,
  getSVDRecommendations,
  getMovieById,
  type Recommendation,
} from "../services/api";
import type { Movie } from "../types/movie";

type Algorithm = "collaborative" | "svd";

interface RecommendedMovie {
  movie: Movie;
  recommendation: Recommendation;
}

const Recommendations = () => {
  const [algorithm, setAlgorithm] = useState<Algorithm>("collaborative");
  const [movies, setMovies] = useState<RecommendedMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRecommendations = async (selected: Algorithm) => {
    try {
      setLoading(true);
      setError("");
      setMovies([]);

      const response =
        selected === "collaborative"
          ? await getCollaborativeRecommendations(1, 10)
          : await getSVDRecommendations(1, 10);

      const validRecommendations = response.recommendations.filter(
        (item) => item.tmdb_id !== null
      );

      const results = await Promise.allSettled(
        validRecommendations.map(async (item) => {
          const movie = await getMovieById(item.tmdb_id!);

          return {
            movie,
            recommendation: item,
          };
        })
      );

      const formattedMovies = results
        .filter(
          (result): result is PromiseFulfilledResult<RecommendedMovie> =>
            result.status === "fulfilled"
        )
        .map((result) => result.value);

      setMovies(formattedMovies);

      if (formattedMovies.length === 0) {
        setError("No recommendations available right now.");
      }
    } catch (err) {
      console.error("Recommendation error:", err);
      setError("Unable to load recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations(algorithm);
  }, [algorithm]);

  return (
    <div className="min-h-full bg-[#08080f] text-white p-8 md:p-10">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-violet-400 mb-3">
          <Sparkles size={20} />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">
            Personalized for you
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-black mb-3">
          Your <span className="text-violet-400">Recommendations</span>
        </h1>

        <p className="text-gray-400 text-sm">
          Discover movies based on your rating patterns and preferences.
        </p>
      </div>

      {/* Algorithm tabs */}
      <div className="flex flex-wrap gap-3 mb-8">
        <button
          onClick={() => setAlgorithm("collaborative")}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition ${
            algorithm === "collaborative"
              ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
              : "bg-white/[0.04] text-gray-400 hover:bg-white/[0.08]"
          }`}
        >
          <Sparkles size={17} />
          Collaborative Filtering
        </button>

        <button
          onClick={() => setAlgorithm("svd")}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition ${
            algorithm === "svd"
              ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
              : "bg-white/[0.04] text-gray-400 hover:bg-white/[0.08]"
          }`}
        >
          <BrainCircuit size={17} />
          SVD Matrix Factorization
        </button>
      </div>

      {/* Section heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">
            {algorithm === "collaborative"
              ? "Based on Similar Movie Ratings"
              : "Based on Predicted Ratings"}
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            {movies.length} recommendations found
          </p>
        </div>

        <button
          onClick={() => fetchRecommendations(algorithm)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-sm text-gray-300 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24">
          <RefreshCw size={35} className="text-violet-400 animate-spin mb-4" />
          <p className="text-gray-400 text-sm">
            Finding movies for you...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="text-center py-20 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
          <Sparkles size={35} className="text-violet-400 mx-auto mb-4" />
          <p className="text-gray-300 mb-4">{error}</p>

          <button
            onClick={() => fetchRecommendations(algorithm)}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-semibold"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Movies */}
      {!loading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {movies.map(({ movie, recommendation }) => (
            <div
              key={movie.id}
              className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-violet-500/40 transition-all duration-300 hover:-translate-y-1"
            >
              <a href={`/movie/${movie.id}`}>
                <div className="relative aspect-[2/3] overflow-hidden bg-[#151521]">
                  {movie.image ? (
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      No Poster
                    </div>
                  )}

                  <div className="absolute top-3 left-3 bg-violet-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg">
                    Recommended
                  </div>

                  {recommendation.predicted_rating !== undefined && (
                    <div className="absolute bottom-3 right-3 bg-black/80 text-yellow-400 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                      ★ {recommendation.predicted_rating.toFixed(1)}
                    </div>
                  )}
                </div>
              </a>

              <div className="p-4">
                <h3 className="text-sm font-bold text-white line-clamp-2 mb-2">
                  {movie.title}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-1">
                  {movie.genre}
                </p>

                {recommendation.recommendation_score !== undefined && (
                  <p className="text-[11px] text-violet-400 mt-3">
                    Recommendation score:{" "}
                    {recommendation.recommendation_score.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Recommendations;
