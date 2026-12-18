import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface WatchlistContextType {
  watchlist: number[];
  addToWatchlist: (movieId: number) => void;
  removeFromWatchlist: (movieId: number) => void;
  isInWatchlist: (movieId: number) => boolean;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(
  undefined
);

export const WatchlistProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [watchlist, setWatchlist] = useState<number[]>(() => {
    const saved = localStorage.getItem("cinematch-watchlist");
    return saved ? JSON.parse(saved) as number[] : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "cinematch-watchlist",
      JSON.stringify(watchlist)
    );
  }, [watchlist]);

  const addToWatchlist = (movieId: number) => {
    setWatchlist((prev) =>
      prev.includes(movieId) ? prev : [...prev, movieId]
    );
  };

  const removeFromWatchlist = (movieId: number) => {
    setWatchlist((prev) => prev.filter((id) => id !== movieId));
  };

  const isInWatchlist = (movieId: number) =>
    watchlist.includes(movieId);

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);

  if (!context) {
    throw new Error(
      "useWatchlist must be used inside WatchlistProvider"
    );
  }

  return context;
};