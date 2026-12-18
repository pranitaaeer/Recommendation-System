import { Play, Info, Sparkles, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-[420px] overflow-hidden rounded-3xl bg-[#15122a] border border-white/[0.06]">
      {/* Background Image */}
      <img
        src="https://image.tmdb.org/t/p/original/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"
        alt="Featured movie"
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />

      {/* Purple Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#08080f] via-[#0d0a1a]/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#08080f] via-transparent to-transparent" />

      {/* Ambient purple glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-violet-600/20 blur-[120px] rounded-full" />

      {/* Content */}
      <div className="relative z-10 flex min-h-[420px] max-w-2xl flex-col justify-center px-8 py-12 md:px-12">
        <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-violet-500/20 border border-violet-500/30 px-4 py-1.5 text-xs font-bold tracking-wider text-violet-300">
          <Sparkles size={14} />
          #1 TRENDING MOVIE
        </span>

        <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
          Inter<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">stellar</span>
        </h1>

        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-gray-300">
          <span>2014</span>
          <span className="text-gray-600">•</span>
          <span>2h 49m</span>
          <span className="text-gray-600">•</span>
          <span>Sci-Fi / Adventure</span>
          <span className="text-gray-600">•</span>
          <span className="inline-flex items-center gap-1 text-yellow-400 font-semibold">
            <Star size={14} fill="currentColor" />
            8.7
          </span>
        </div>

        <p className="mb-7 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
          When Earth becomes uninhabitable, a team of explorers travels
          beyond this galaxy to discover whether mankind has a future
          among the stars.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate("/movie/2")}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-semibold text-white transition hover:from-violet-500 hover:to-fuchsia-500 shadow-lg shadow-violet-700/40"
          >
            <Play size={18} fill="currentColor" />
            Explore Movie
          </button>

          <button
            onClick={() => navigate("/discover")}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-6 py-3 font-semibold text-white backdrop-blur-sm transition hover:bg-white/[0.15]"
          >
            <Info size={18} />
            Discover More
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;