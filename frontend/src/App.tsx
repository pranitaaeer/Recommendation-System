
import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Watchlist from "./pages/Watchlist";
import WatchHistory from "./pages/WatchHistory";
import Recommendations from "./pages/Recommendations";
import MovieDetails from "./pages/MovieDetails";
import { WatchlistProvider } from "./context/WatchlistContext";

export default function App() {
  return (
    <WatchlistProvider>
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: "#08080f",
          width: "100%",
        }}
      >
        <Sidebar />

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            height: "100vh",
            overflow: "hidden",
          }}
        >
          <Navbar />

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/watch-history" element={<WatchHistory />} />
              <Route path="/recommendations" element={<Recommendations />} />
              <Route path="/movie/:id" element={<MovieDetails />} />
            </Routes>
          </div>
        </div>
      </div>
    </WatchlistProvider>
  );
}
