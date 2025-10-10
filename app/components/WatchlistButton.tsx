"use client";
import React, { useMemo, useState, useEffect } from "react";
import WatchlistModal from "./WatchlistModal";
import { getUserWatchlists, isStockInAnyWatchlist } from "@/lib/actions/watchlist.actions";
import { getCurrentUser } from "@/lib/actions/user.actions";

const WatchlistButton = ({
  symbol,
  company,
  isInWatchlist,
  showTrashIcon = false,
  type = "button",
  onWatchlistChange,
}: WatchlistButtonProps) => {
  const [added, setAdded] = useState<boolean>(!!isInWatchlist);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [watchlists, setWatchlists] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = await getCurrentUser();
        if (user?.id) {
          setUserId(user.id);
          
          // Check if stock is in any watchlist
          const isInWatchlist = await isStockInAnyWatchlist(user.id, symbol);
          setAdded(isInWatchlist);
          
          // Fetch user's watchlists
          const userWatchlists = await getUserWatchlists(user.id);
          // Ensure watchlists are properly serialized
          const serializedWatchlists = userWatchlists.map((watchlist: any) => ({
            ...watchlist,
            stocks: watchlist.stocks.map((stock: any) => ({
              ...stock,
              addedAt: stock.addedAt.toString()
            }))
          }));
          setWatchlists(serializedWatchlists);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [symbol]);

  const label = useMemo(() => {
    if (type === "icon") return added ? "" : "";
    return added ? "Remove from Watchlist" : "Add to Watchlist";
  }, [added, type]);

  const handleClick = () => {
    if (added) {
      // For now, we'll just toggle the local state
      // In a full implementation, we would show a modal to select which watchlist to remove from
      const next = !added;
      setAdded(next);
      onWatchlistChange?.(symbol, next);
    } else {
      // Open modal to select watchlist
      setIsModalOpen(true);
    }
  };

  const handleWatchlistUpdate = async () => {
    // Refresh watchlists and check if stock is now in any watchlist
    if (userId) {
      const updatedWatchlists = await getUserWatchlists(userId);
      // Ensure watchlists are properly serialized
      const serializedWatchlists = updatedWatchlists.map((watchlist: any) => ({
        ...watchlist,
        stocks: watchlist.stocks.map((stock: any) => ({
          ...stock,
          addedAt: stock.addedAt.toString()
        }))
      }));
      setWatchlists(serializedWatchlists);
      
      const isInWatchlist = await isStockInAnyWatchlist(userId, symbol);
      setAdded(isInWatchlist);
      
      onWatchlistChange?.(symbol, isInWatchlist);
    }
  };

  if (loading) {
    return (
      <button className={`watchlist-btn ${type === "icon" ? "watchlist-icon-btn" : ""}`} disabled>
        {type === "icon" ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FACC15"
            strokeWidth="1.5"
            className="watchlist-star animate-pulse"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.385a.563.563 0 00-.182-.557L3.04 10.385a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345l2.125-5.111z"
            />
          </svg>
        ) : (
          <span>Loading...</span>
        )}
      </button>
    );
  }

  if (type === "icon") {
    return (
      <>
        <button
          title={added ? `Remove ${symbol} from watchlist` : `Add ${symbol} to watchlist`}
          aria-label={added ? `Remove ${symbol} from watchlist` : `Add ${symbol} to watchlist`}
          className={`watchlist-icon-btn ${added ? "watchlist-icon-added" : ""}`}
          onClick={handleClick}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={added ? "#FACC15" : "none"}
            stroke="#FACC15"
            strokeWidth="1.5"
            className="watchlist-star"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.385a.563.563 0 00-.182-.557L3.04 10.385a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345l2.125-5.111z"
            />
          </svg>
        </button>
        
        {userId && (
          <WatchlistModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            userId={userId}
            symbol={symbol}
            company={company}
            watchlists={watchlists}
            onWatchlistUpdate={handleWatchlistUpdate}
          />
        )}
      </>
    );
  }

  return (
    <>
      <button className={`watchlist-btn ${added ? "watchlist-remove" : ""}`} onClick={handleClick}>
        {showTrashIcon && added ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5 mr-2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m-7 4v6m4-6v6m4-6v6" />
          </svg>
        ) : null}
        <span>{label}</span>
      </button>
      
      {userId && (
        <WatchlistModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          userId={userId}
          symbol={symbol}
          company={company}
          watchlists={watchlists}
          onWatchlistUpdate={handleWatchlistUpdate}
        />
      )}
    </>
  );
};

export default WatchlistButton;