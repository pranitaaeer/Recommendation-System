
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Film, Loader2 } from "lucide-react";
import MovieCard from "../components/MovieCard";
import { useWatchlist } from "../context/WatchlistContext";
import type { Movie } from "../types/movie";
import { getMovies, saveSearchHistory } from "../services/api";

const languageNames: Record<string, string> = {
  hi: "Hindi",
  gu: "Gujarati",
  ta: "Tamil",
  mr: "Marathi",
  en: "English",
};

const getLanguageName = (language?: string) => {
  if (!language) return "Unknown";
  return languageNames[language.toLowerCase()] || "Unknown";
};



const languages = [
  "All",
  "Hindi",
  "Gujarati",
  "Tamil",
  "Marathi",
  "English",
  "Unknown",
];

const Discover = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToWatchlist } = useWatchlist();

  const handleSearch = async () => {
    const query = search.trim();

    if (!query) return;

    try {
      await saveSearchHistory(query);
    } catch (err) {
      console.error("Failed to save search history:", err);
    }
   };

  // Fetch movies from backend API
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMovies();
        setMovies(data);
      } catch (err) {
        console.error("Failed to fetch movies:", err);
        setError(
          "Unable to load movies. Please check whether the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Search, language filter and sorting
  const filteredMovies = useMemo(() => {
    let result = movies.filter((movie) => {
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const movieLanguage = getLanguageName(movie.originalLanguage);

      const matchesLanguage =
        language === "All" || movieLanguage === language;

      return matchesSearch && matchesLanguage;
    });

    if (sortBy === "rating") {
      result = [...result].sort(
        (a, b) => b.rating - a.rating
      );
    } else if (sortBy === "year") {
      result = [...result].sort(
        (a, b) => b.year - a.year
      );
    } else if (sortBy === "popular") {
      result = [...result].sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );
    }

    return result;
  }, [movies, search, language, sortBy]);

  return (
    <main className="p-8 lg:p-10">
      <div className="mb-10">
        <p className="text-violet-400 text-sm font-semibold mb-2">
          EXPLORE COLLECTION
        </p>

        <h1 className="text-3xl font-bold">
          Discover Movies
        </h1>

        <p className="text-gray-500 mt-2">
          Explore movies and find your next favourite.
        </p>
      </div>

      {/* Search and Sorting */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex items-center gap-3 bg-[#171722] border border-white/5 rounded-xl px-4 py-3 flex-1">
          <Search size={20} className="text-gray-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            placeholder="Search movies..."
            className="bg-transparent outline-none w-full text-sm"
          />
        </div>

        <div className="flex items-center gap-3 bg-[#171722] border border-white/5 rounded-xl px-4 py-3">
          <SlidersHorizontal size={18} className="text-violet-400" />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent outline-none text-sm text-gray-300"
          >
            <option value="popular" className="bg-[#171722]">
              Most Popular
            </option>
            <option value="rating" className="bg-[#171722]">
              Highest Rated
            </option>
            <option value="year" className="bg-[#171722]">
              Newest First
            </option>
          </select>
        </div>
      </div>

      {/* Language Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        {languages.map((item) => (
          <button
            key={item}
            onClick={() => setLanguage(item)}
            className={`px-5 py-2 rounded-full text-sm transition ${
              language === item
                ? "bg-violet-600 text-white"
                : "bg-[#171722] text-gray-400 hover:bg-violet-600/20 hover:text-violet-300"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Movie Count */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {language === "All" ? "All Movies" : `${language} Movies`}
        </h2>

        <span className="text-sm text-gray-500">
          {filteredMovies.length} movies found
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-20 text-center">
          <Loader2
            size={40}
            className="mx-auto text-violet-500 animate-spin mb-4"
          />
          <p className="text-gray-400">Loading movies...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-20 text-center">
          <Film size={45} className="mx-auto text-red-400 mb-4" />
          <h3 className="text-xl font-semibold">Something went wrong</h3>
          <p className="text-gray-500 mt-2">{error}</p>
        </div>
      )}

      {/* Movies */}
      {!loading && !error && filteredMovies.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onAddToWatchlist={addToWatchlist}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredMovies.length === 0 && (
        <div className="py-20 text-center">
          <Film size={45} className="mx-auto text-gray-600 mb-4" />

          <h3 className="text-xl font-semibold">
            No movies found
          </h3>

          <p className="text-gray-500 mt-2">
            Try another search or language.
          </p>
        </div>
      )}
    </main>
  );
};

export default Discover;
