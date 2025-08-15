"use client";

import { useState } from "react";

type playStatus = "completed" | "playing" | "playlist";


interface EditPopupProps {
  initialplayed: number;
  initialUserRating: number;
  initialUserStatus: string;
  id: string;
  onClose: () => void;
  onSave: (data: { played: number; rating: number; status: playStatus }) => void;
  index:number;
  currentHours:number;
  currentRating:number;
  currentStatus:playStatus;
}

export default function EditPopupgam({
  initialplayed,
  initialUserRating,
  initialUserStatus,
  id,
  onClose,
  onSave,
}: EditPopupProps) {
  const [played, setPlayed] = useState<number>(initialplayed);
  const [rating, setRating] = useState<number>(initialUserRating);
  const [status, setStatus] = useState<playStatus>(initialUserStatus as playStatus);
  

  const handleSave = () => {
    onSave({
      played,
      rating,
      status,
    });
    
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-[#0f0f0f] p-6 rounded-lg shadow-lg w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-4">Edit</h2>
        
        {/* Played Hours */}
        <div className="mb-4">
          <label className="block mb-2 text-sm">Played Hours:</label>
          <input
            type="number"
            min={0}
            value={played}
            onChange={(e) => setPlayed(Number(e.target.value))}
            className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
          />
        </div>

        {/* Status */}
        <div className="mb-4">
          <label className="block mb-2 text-sm">Status:</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as playStatus)}
            className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
          >
            <option value="completed">Completed</option>
            <option value="playing">Playing</option>
            <option value="planned">Planned</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>

        {/* Rating (only if completed) */}
        {status === "completed" && (
          <div className="mb-4">
            <label className="block mb-2 text-sm">Your Rating:</label>
            <input
              type="number"
              min={0}
              max={10}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full p-2 rounded bg-[#1e1e1e] border border-[#2C2C2C] focus:outline-none"
            />
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-500 rounded hover:bg-gray-600">
            Cancel
          </button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-500 rounded hover:bg-blue-600">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
