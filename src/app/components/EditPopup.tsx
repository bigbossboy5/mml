"use client";

import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

type WatchStatus = "completed" | "watching" | "watchlist";

interface EditPopupProps {
  isOpen: boolean;
  watched: number;
  rating: number;
  maxEpisodes: number;
  status: WatchStatus;
  onSave: (data: { watched: number; rating: number; status: WatchStatus }) => void;
  onClose: () => void;
  index: number;
  currentEpisodes: number;
  currentStatus: WatchStatus;
  currentRating: number;
}

const EditPopup: React.FC<EditPopupProps> = ({
  isOpen,
  watched,
  rating,
  maxEpisodes,
  status,
  onSave,
  onClose,
}) => {
  const [localWatched, setLocalWatched] = useState(watched);
  const [localRating, setLocalRating] = useState(rating);
  const [localStatus, setLocalStatus] = useState<WatchStatus>(status);
  const [userChangedStatus, setUserChangedStatus] = useState(false);

  useEffect(() => {
    setLocalWatched(watched);
    setLocalRating(rating);
    setLocalStatus(status);
    setUserChangedStatus(false);
  }, [watched, rating, status]);

  useEffect(() => {
    if (!userChangedStatus) {
      if (localWatched === maxEpisodes) {
        setLocalStatus("completed");
      } else if (localWatched === 0) {
        setLocalStatus("watchlist");
      } else {
        setLocalStatus("watching");
      }
    }
  }, [localWatched, maxEpisodes, userChangedStatus]);

  useEffect(() => {
    if (localStatus === "completed" && localWatched !== maxEpisodes) {
      setLocalWatched(maxEpisodes);
    }
  }, [localStatus, maxEpisodes]);

  const handleSave = () => {
    onSave({ watched: localWatched, rating: localRating, status: localStatus });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="relative w-full max-w-md p-6 bg-[#121212] border border-[#2C2C2C] rounded-2xl text-white">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[#ffbade] hover:text-pink-300 focus:outline-none"
          aria-label="Close edit modal"
        >
          <FontAwesomeIcon icon={faXmark} size="lg" />
        </button>

        <h2 className="text-xl font-semibold mb-4">Edit Anime Info</h2>

        <div className="mb-4">
          <label className="block mb-1">Status</label>
          <select
            value={localStatus}
            onChange={(e) => {
              setLocalStatus(e.target.value as WatchStatus);
              setUserChangedStatus(true);
            }}
            className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
          >
            <option value="completed">Completed</option>
            <option value="watching">Watching</option>
            <option value="watchlist">Watchlist</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-1">Watched Episodes</label>
          <input
            type="number"
            min={0}
            max={maxEpisodes}
            value={localWatched}
            onChange={(e) => {
              const val = Number(e.target.value);
              setLocalWatched(val <= maxEpisodes ? val : maxEpisodes);
            }}
            className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
          />
        </div>

        {localStatus === "completed" && (
          <div className="mb-4">
            <label className="block mb-1">User Rating</label>
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={localRating}
              onChange={(e) => setLocalRating(Number(e.target.value))}
              className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
            />
          </div>
        )}

        <button
          onClick={handleSave}
          className="w-full py-2 mt-4 bg-[#ffbade] text-black rounded hover:bg-pink-400 transition"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default EditPopup;
