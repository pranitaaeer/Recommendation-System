
import {
  House,
  Compass,
  Bookmark,
  Heart,
  Clapperboard,
  Sparkles,
  History,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { name: "Home", path: "/", icon: House },
  { name: "Discover", path: "/discover", icon: Compass },
  { name: "Watchlist", path: "/watchlist", icon: Bookmark },
  { name: "Watch History", path: "/watch-history", icon: History },
  { name: "Recommendations", path: "/recommendations", icon: Sparkles },
];

export default function Sidebar() {
  return (
    <aside
      style={{
        width: "270px",
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
      className="relative bg-[#0b0b14] p-6 flex flex-col overflow-y-auto border-r border-white/[0.06]"
    >
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 bg-violet-600/20 blur-[100px] rounded-full" />

      <div className="relative">
        <div className="flex items-center gap-3 mb-12">
          <div className="relative">
            <div className="absolute inset-0 bg-violet-600 blur-lg opacity-60 rounded-2xl" />
            <div className="relative bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-2xl">
              <Clapperboard size={22} className="text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-black tracking-tight">
            Cine<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">Match</span>
          </h1>
        </div>

        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 px-1">
          Menu
        </p>

        <nav className="space-y-2">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `relative group flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-700/40"
                    : "text-gray-400 hover:text-white hover:bg-white/[0.06]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-6 w-1 h-6 bg-gradient-to-b from-violet-400 to-fuchsia-400 rounded-r-full" />
                  )}
                  <Icon
                    size={19}
                    className="transition-transform duration-300 group-hover:scale-110"
                  />
                  {name}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="relative mt-auto pt-10">
        <div className="relative overflow-hidden p-5 rounded-3xl bg-gradient-to-br from-violet-600/25 via-fuchsia-600/15 to-transparent border border-violet-500/25">
          <div className="absolute -top-10 -right-10 w-28 h-28 bg-fuchsia-500/30 blur-3xl rounded-full" />

          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mb-4">
              <Heart className="text-violet-300" size={20} fill="currentColor" />
            </div>

            <h3 className="font-bold text-sm mb-1.5 text-white">
              Your taste matters
            </h3>

            <p className="text-xs text-gray-400 leading-relaxed">
              Rate movies to get personalized recommendations.
            </p>

            <button className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/10 py-2.5 rounded-xl transition">
              <Sparkles size={13} />
              Rate now
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
