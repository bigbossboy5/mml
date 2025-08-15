"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter, faSort, faPlus, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePopupStoregames } from "../categoryp/store";
import { AnimatePresence, motion, MotionValue } from "framer-motion";


const EditPopupgam = dynamic(() => import("../components/EditPopupgam"), { ssr: false });

interface Games {
  name: string;
  type: string;
  imageUrl: string;
  Hours: number;
  rating: number;
  genres?: string; // <--- changed from description to genres
  id: string;
  playedHours?: number;
  userRating?: number;
  userStatus?: playStatus;
}

type playStatus = "completed" | "playing" | "playlist";

const statusColors: Record<playStatus, string> = {
  completed: "bg-[#81ed52]",
  playing: "bg-yellow-500",
  playlist: "bg-gray-500",
};

export default function Panelani() {
  const { setOpen, isOpen } = usePopupStoregames((state) => state);
  const [GamesList, setGamesList] = useState<Games[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [playStatuses, setplayStatuses] = useState<Record<number, playStatus>>({});
  const [playedHours, setplayedHours] = useState<Record<number, number>>({});
  const [userRatings, setUserRatings] = useState<Record<number, number>>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Filter & Sort state
  const [filterStatus, setFilterStatus] = useState<playStatus | "all">("all");
  const [sortField, setSortField] = useState<"name" | "Hours" | "rating">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);

  useEffect(() => {
    fetch("/api/games")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setGamesList(j.data);
          const newplayed: Record<number, number> = {};
          const newRatings: Record<number, number> = {};
          const newStatuses: Record<number, playStatus> = {};

          j.data.forEach((Games: Games, index: number) => {
            const played = Games.playedHours || 0;
            newplayed[index] = played;
            newRatings[index] = Games.userRating || Games.rating;
            if (played === 0) newStatuses[index] = "playlist";
            else newStatuses[index] = "playing"; // If played > 0 but not full Hours
          });

          setplayedHours(newplayed);
          setUserRatings(newRatings);
          setplayStatuses(newStatuses);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isOpen]);

  const updateStatus = (index: number, played: number, totalHours: number) => {
    if (played === 0) setplayStatuses((prev) => ({ ...prev, [index]: "playlist" }));
    else setplayStatuses((prev) => ({ ...prev, [index]: "playing" }));
  };

  const deleteGames = async (id: string) => {
    if (!confirm("Are you sure you want to delete this Games?")) return;
    try {
      await fetch(`/api/games/${id}`, { method: "DELETE" });
      setGamesList((prev) => prev.filter((a) => a.id !== id));
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const prepared = GamesList
    .map((Games, idx) => ({ Games, idx }))
    .filter(({ idx }) => filterStatus === "all" ? true : playStatuses[idx] === filterStatus)
    .sort((a, b) => {
      let comp = 0;
      if (sortField === "name") comp = a.Games.name.localeCompare(b.Games.name);
      else if (sortField === "Hours") comp = (playedHours[a.idx] || 0) - (playedHours[b.idx] || 0);
      else if (sortField === "rating") comp = (userRatings[a.idx] || a.Games.rating) - (userRatings[b.idx] || b.Games.rating);
      return sortAsc ? comp : -comp;
    });

    

  const BASE_MIN_H = 120;
  const HOVER_MIN_H = 240;

  const renderCard = ({ Games, idx }: { Games: Games; idx: number }) => {
    const isHover = hovered === idx;
    const genreText = Games.genres || "";
    const long = genreText.length > 100;
    const isExp = !!expanded[idx];
    const played = playedHours[idx] || 0;
    const status = playStatuses[idx] || "playlist";
    const rating = userRatings[idx] || Games.rating;

    return (
      <motion.div
      key={Games.id}
      onMouseEnter={() => setHovered(idx)}
      onMouseLeave={() => setHovered(null)}
      layout
      className={`transition-all duration-300 bg-[#1a1a1a] hover:shadow-xl hover:border-[#FFBABB] border border-[#2C2C2C] rounded-xl p-4 relative overflow-hidden`}
      animate={{
        scale: hovered === idx ? 1.02 : 1,
        minHeight: hovered === idx ? HOVER_MIN_H : BASE_MIN_H,
      }}
    >
      {/* Header: Status badge + Action buttons */}
      {/* Status + Buttons */}
<div className="absolute top-2 right-2 flex items-center gap-2 z-10">
  <span className={`text-xs px-2 py-1 rounded-full text-white capitalize ${statusColors[status]}`}>
    {status}
  </span>

  <AnimatePresence>
    {isHover && (
      <motion.div
        className="flex gap-2"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <button
          className="text-white hover:text-yellow-400"
          onClick={(e) => {
            e.stopPropagation();
            setEditingIndex(idx);
          }}
        >
          <FontAwesomeIcon icon={faPen} />
        </button>
        <button
          className="text-red-500 hover:text-red-600"
          onClick={(e) => {
            e.stopPropagation();
            deleteGames(Games.id);
          }}
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </motion.div>
    )}
  </AnimatePresence>
</div>

    
      {/* Body: Image + Info */}
      <div className="flex gap-4">
        <img
          src={Games.imageUrl}
          alt={Games.name}
          className="w-20 h-20 rounded-md object-cover border border-gray-700"
        />
    
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white">{Games.name}</h3>
          <div className="text-sm text-gray-400 mt-1">
          <AnimatePresence>

          {isHover && (
            <motion.div
              className="mt-1 text-sm text-yellow-400"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.3 }}
            >
              Rating: {Games.rating}
            </motion.div>
          )}
        </AnimatePresence>

          </div>
    
          <AnimatePresence>

          {isHover && (
            <motion.div
              className="flex flex-wrap gap-1 mt-2"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.3 }}
            >
              {Games.genres && Array.isArray(genreText) &&  genreText.map((genre,i) => (
                <motion.span
                key={i}
                className="px-2 py-1 rounded-full text-xs bg-[#FFBABB] text-white cursor-default"
                whileHover={{ scale: 1.1, backgroundColor: "#ffc4c5" }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {genre}
              </motion.span>

              ))}
            </motion.div>
          )}
          
        </AnimatePresence>

        </div>
      </div>
    
      {/* Footer: Played hours + Rating (when not hovering) */}
      {!isHover && (
        <div className="absolute bottom-2 right-2 text-right text-xs text-gray-400">
          <div>Hours played: {played}</div>
          {status === "completed" && <div>Rating: {rating}</div>}
        </div>
      )}
    </motion.div>
    
    );
  };

  const handleSaveEdit = async (data: { played: number; rating: number; status: playStatus }) => {
    if (editingIndex === null) return;
    const Games = GamesList[editingIndex];
    setplayedHours((p) => ({ ...p, [editingIndex]: data.played }));
    setUserRatings((p) => ({ ...p, [editingIndex]: data.rating }));
    updateStatus(editingIndex, data.played, Games.Hours);
    setEditingIndex(null);
    await fetch(`/api/games/${Games.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playedHours: data.played, userRating: data.rating, userStatus: data.status }),
    });
  };

  return (
    <div className="w-[1100px] min-h-[630px] bg-[#0f0f0e] rounded-2xl mx-auto mt-16 text-[#FFBABB] p-6 overflow-auto">
      {/* Edit popup */}
      {editingIndex !== null && (
        <EditPopupgam   
          index={editingIndex}
          currentHours={playedHours[editingIndex] || 0}
          currentRating={userRatings[editingIndex] || GamesList[editingIndex].rating}
          currentStatus={playStatuses[editingIndex] || "playlist"}
          onSave={handleSaveEdit}
          onClose={() => setEditingIndex(null)}
           initialplayed={0} initialUserRating={0} initialUserStatus={""} id={""}
        />
      )}

      {/* Header buttons + Cards */}

      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center space-x-4 text-lg">
          {/* Filter */}
          <div className="relative">
            <motion.button 
             whileHover={{ scale: 1.05, backgroundColor: "#FFBABB" ,color: "white"}} // Tailwind pink-500
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 200,duration: 0.1 }}
              className=" text-[#FFBABB] font-semibold px-4 py-2 rounded-md transition cursor-pointer ml-2"
                onClick={() => setShowFilter((v) => !v)}><FontAwesomeIcon icon={faFilter} /></motion.button>
            {showFilter && (
              <div className="absolute mt-2 p-3 bg-[#121212] rounded-md shadow-lg z-20 w-[200px]">
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)} className=" bg-[#0f0f0e] text-bold border border-[#2C2C2C] p-1 rounded w-full">
                  <option className="cursor-pointer " value="all">All</option>
                  <option className="cursor-pointer " value="completed">Completed</option>
                  <option className="cursor-pointer " value="playing">playing</option>
                  <option className="cursor-pointer " value="playlist">playlist</option>
                </select>
              </div>
            )}
          </div>

          {/* Sort */}
          <div className="relative">
            <motion.button whileHover={{ scale: 1.05, backgroundColor: "#FFBABB" ,color: "white" }} // Tailwind blue-500
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200 }}
            className=" text-[#FFBABB] font-semibold px-4 py-2 rounded-md transition cursor-pointer" 
            onClick={() => setShowSort((v) => !v)}><FontAwesomeIcon icon={faSort} /></motion.button>
            {showSort && (
              <div className=" absolute mt-2 p-3 bg-[#121212] rounded-md shadow-lg z-20 w-[200px]">
                <label className="block mb-1 text-sm">Sort By</label>
                <select value={sortField} onChange={(e) => setSortField(e.target.value as any)} className=" bg-[#0f0f0e] border border-[#2C2C2C] p-1 rounded w-full mb-2">
                  <option className="cursor-pointer " value="name">name</option>
                  <option className="cursor-pointer " value="Hours">Hours</option>
                  <option className="cursor-pointer " value="rating">Rating</option>
                </select>
                <button onClick={() => setSortAsc((v) => !v)} className="w-full py-1 bg-[#FFBABB] text-black rounded">
                  {sortAsc ? "Asc" : "Desc"}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center mr-[35%] text-lg">
          <input type="text" placeholder="Search items…" className="bg-transparent border-b border-[#FFBABB] px-2 py-1 placeholder-[#FFBABB]/80 focus:outline-none" />
          <button onClick={() => setOpen(true)} className="flex items-center absolute right-[10px] font-semibold"><FontAwesomeIcon icon={faPlus} /><span>Add New</span></button>
        </div>
      </div>

      {/* Cards two-column layout */}
      <div className="flex gap-4">
        <div className="flex flex-col gap-4 flex-1">
          {loading ? <div>Loading…</div> : prepared.filter((_, i) => i % 2 === 0).map(renderCard)}
        </div>
        <div className="flex flex-col gap-4 flex-1">
          {prepared.filter((_, i) => i % 2 === 1).map(renderCard)}
        </div>
      </div>
    </div>
  );
}
