import { Bell, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();

  const pageTitles: Record<string, string> = {
    "/": "Home",
    "/discover": "Discover",
    "/watchlist": "My Watchlist",
  };

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/movie/")
      ? "Movie Details"
      : "CineMatch");

  return (
    <header
      style={{
        height: "72px",
        flexShrink: 0,
        background: "#0b0b14",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
      }}
    >
      <div>
        <h2 style={{ fontSize: "18px", fontWeight: 700, letterSpacing: "-0.3px" }}>
          {title}
        </h2>
        <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
          Discover your next favourite movie.
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <button
          aria-label="Notifications"
          style={{
            background: "transparent",
            border: "none",
            color: "#9ca3af",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Bell size={20} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              background: "rgba(124,58,237,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#a855f7",
            }}
          >
            <UserRound size={18} />
          </div>

          <div>
            <p style={{ fontSize: "13px", fontWeight: 600 }}>Movie Lover</p>
            <p style={{ fontSize: "11px", color: "#6b7280" }}>Free Account</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;