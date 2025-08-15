"use client";

import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

type readStatus = "completed" | "reading" | "readlist";

interface EditPopupProps {
  isOpen: boolean;
  readed: number;
  rating: number;
  maxchapters: number;
  status: readStatus;
  onSave: (data: { readed: number; rating: number; status: readStatus }) => void;
  onClose: () => void;
  index: number;
  currentchapters: number;
  currentStatus: readStatus;
  currentRating: number;
}

const EditPopup: React.FC<EditPopupProps> = ({
  isOpen,
  readed,
  rating,
  maxchapters,
  status,
  onSave,
  onClose,
}) => {
  const [localreaded, setLocalreaded] = useState(readed);
  const [localRating, setLocalRating] = useState(rating);
  const [localStatus, setLocalStatus] = useState<readStatus>(status);
  const [userChangedStatus, setUserChangedStatus] = useState(false);

  useEffect(() => {
    setLocalreaded(readed);
    setLocalRating(rating);
    setLocalStatus(status);
    setUserChangedStatus(false);
  }, [readed, rating, status]);

  useEffect(() => {
    if (!userChangedStatus) {
      if (localreaded === maxchapters) {
        setLocalStatus("completed");
      } else if (localreaded === 0) {
        setLocalStatus("readlist");
      } else {
        setLocalStatus("reading");
      }
    }
  }, [localreaded, maxchapters, userChangedStatus]);

  useEffect(() => {
    if (localStatus === "completed" && localreaded !== maxchapters) {
      setLocalreaded(maxchapters);
    }
  }, [localStatus, maxchapters]);

  const handleSave = () => {
    onSave({ readed: localreaded, rating: localRating, status: localStatus });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="relative w-full max-w-md p-6 bg-[#121212] border border-[#2C2C2C] rounded-2xl text-white">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[#BABCFF] hover:text-[#c1c3ff] focus:outline-none"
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
              setLocalStatus(e.target.value as readStatus);
              setUserChangedStatus(true);
            }}
            className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
          >
            <option value="completed">Completed</option>
            <option value="reading">reading</option>
            <option value="readlist">readlist</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-1">readed chapters</label>
          <input
            type="number"
            min={0}
            max={maxchapters}
            value={localreaded}
            onChange={(e) => {
              const val = Number(e.target.value);
              setLocalreaded(val <= maxchapters ? val : maxchapters);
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
          className="w-full py-2 mt-4 bg-[#BABCFF] text-black rounded hover:bg-[#c1c3ff] transition"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default EditPopup;
