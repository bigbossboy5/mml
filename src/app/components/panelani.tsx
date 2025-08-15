"use client";

import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter, faSort, faPlus, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePopupStore } from "../categoryp/store";

const EditPopup = dynamic(() => import("../components/EditPopup"), { ssr: false });

interface Anime {
  title: string;
  type: string;
  imageUrl: string;
  episodes: number;
  rating: number;
  description?: string;
  id: string;
  watchedEpisodes?: number;
  userRating?: number;
  userStatus?: WatchStatus;
}

type WatchStatus = "completed" | "watching" | "watchlist";

const statusColors: Record<WatchStatus, string> = {
  completed: "bg-green-500",
  watching: "bg-yellow-400",
  watchlist: "bg-gray-400",
};

export default function Panelani() {
  const { setOpen, isOpen } = usePopupStore((state) => state);
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [watchStatuses, setWatchStatuses] = useState<Record<number, WatchStatus>>({});
  const [watchedEpisodes, setWatchedEpisodes] = useState<Record<number, number>>({});
  const [userRatings, setUserRatings] = useState<Record<number, number>>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Filter & Sort state
  const [filterStatus, setFilterStatus] = useState<WatchStatus | "all">("all");
  const [sortField, setSortField] = useState<"title" | "episodes" | "rating">("title");
  const [sortAsc, setSortAsc] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);

  useEffect(() => {
    fetch("/api/anime")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setAnimeList(j.data);
          const newWatched: Record<number, number> = {};
          const newRatings: Record<number, number> = {};
          const newStatuses: Record<number, WatchStatus> = {};

          j.data.forEach((anime: Anime, index: number) => {
            newWatched[index] = anime.watchedEpisodes || 0;
            newRatings[index] = anime.userRating || anime.rating;
            newStatuses[index] = anime.userStatus || "watchlist";
          });

          setWatchedEpisodes(newWatched);
          setUserRatings(newRatings);
          setWatchStatuses(newStatuses);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isOpen]);

  const updateStatus = (index: number, status: WatchStatus) => {
    setWatchStatuses((prev) => ({ ...prev, [index]: status }));
  };

  const deleteAnime = async (id: string) => {
    if (!confirm("Are you sure you want to delete this anime?")) return;
    try {
      await fetch(`/api/anime/${id}`, { method: "DELETE" });
      setAnimeList((prev) => prev.filter((a) => a.id !== id));
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  // prepare filtered & sorted list
  const prepared = animeList
    .map((anime, idx) => ({ anime, idx }))
    .filter(({ idx }) =>
      filterStatus === "all" ? true : watchStatuses[idx] === filterStatus
    )
    .sort((a, b) => {
      let comp = 0;
      if (sortField === "title") comp = a.anime.title.localeCompare(b.anime.title);
      else if (sortField === "episodes") comp = (watchedEpisodes[a.idx] || 0) - (watchedEpisodes[b.idx] || 0);
      else if (sortField === "rating") comp = (userRatings[a.idx] || a.anime.rating) - (userRatings[b.idx] || b.anime.rating);
      return sortAsc ? comp : -comp;
    });

  const BASE_MIN_H = 120;
  const HOVER_MIN_H = 240;

  const renderCard = ({ anime, idx }: { anime: Anime; idx: number }) => {
    const isHover = hovered === idx;
    const desc = anime.description || "";
    const long = desc.length > 100;
    const isExp = !!expanded[idx];
    const watched = watchedEpisodes[idx] || 0;
    const status = watchStatuses[idx] || "watchlist";
    const rating = userRatings[idx] || anime.rating;

    return (
      <motion.div
        key={anime.id}
        onMouseEnter={() => setHovered(idx)}
        onMouseLeave={() => setHovered(null)}
        layout
        className="  bg-[#1a1a1a] hover:shadow-xl hover:border-[#ffbade] border border-[#2C2C2C] rounded-xl p-4 relative overflow-hidden"
        animate={{ minHeight: isHover ? HOVER_MIN_H : BASE_MIN_H }}
        transition={{ type: "spring", stiffness: 150, damping: 20 }}
      >
        {/* Status + Edit/Delete */}
        <div className="absolute top-2 right-2 flex items-center space-x-1">
          <span className="text-sm text-white capitalize">{status}</span>
          <span className={`w-3 h-3 rounded-full ${statusColors[status]}`}></span>
          {isHover && (
            <>
              <button className="text-white ml-2" onClick={(e) => { e.stopPropagation(); setEditingIndex(idx); }}>
                <FontAwesomeIcon icon={faPen} />
              </button>
              <button className="text-red-400 ml-2" onClick={(e) => { e.stopPropagation(); deleteAnime(anime.id); }}>
                <FontAwesomeIcon icon={faTrash} />
              </button>
            </>
          )}
        </div>

        {/* Image + Details */}
        <div className="flex items-start gap-4">
          <img src={anime.imageUrl} alt={anime.title} className="w-20 h-20 object-cover rounded-md flex-shrink-0" />
          <div className="flex flex-col flex-1">
            <h3 className="text-lg font-semibold text-white">{anime.title}</h3>
            <div className="mt-1 text-sm text-gray-300">
              {isHover ? `Rating: ${rating}` : anime.type}
            </div>
            {isHover && (
              <div className="mt-2 text-sm text-gray-200 overflow-auto" style={{ maxHeight: isExp ? "none" : 100 }}>
                {desc}
                {long && !isExp && (
                  <button className="mt-1 text-xs underline text-pink-300" onClick={(e) => { e.stopPropagation(); setExpanded((p) => ({ ...p, [idx]: true })); }}>
                    See more
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer (episodes/rating) */}
        {!isHover && (
          <div className="absolute bottom-2 right-2 text-xs text-gray-300 text-right">
            <div>Episodes: {watched}/{anime.episodes}</div>
            {status === "completed" && <div>Rating: {rating}</div>}
          </div>
        )}
      </motion.div>
    );
  };

  const handleSaveEdit = async (data: { watched: number; rating: number; status: WatchStatus }) => {
    if (editingIndex === null) return;
    const anime = animeList[editingIndex];
    setWatchedEpisodes((p) => ({ ...p, [editingIndex]: data.watched }));
    setUserRatings((p) => ({ ...p, [editingIndex]: data.rating }));
    updateStatus(editingIndex, data.status);
    setEditingIndex(null);
    await fetch(`/api/anime/${anime.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ watchedEpisodes: data.watched, userRating: data.rating, userStatus: data.status }),
    });
  };

  return (
    <div className="w-[1100px] min-h-[630px] bg-[#0f0f0e] rounded-2xl mx-auto mt-16 text-[#ffbade] p-6 overflow-auto">
      {/* Edit popup */}
      {editingIndex !== null && (
        <EditPopup
          isOpen
          index={editingIndex}
          maxEpisodes={animeList[editingIndex].episodes}
          currentEpisodes={watchedEpisodes[editingIndex] || 0}
          currentRating={userRatings[editingIndex] || animeList[editingIndex].rating}
          currentStatus={watchStatuses[editingIndex] || "watchlist"}
          onSave={handleSaveEdit}
          onClose={() => setEditingIndex(null)}
          watched={0}
          rating={0}
          status="completed"
        />
      )}

      {/* Header: filter/sort/search/add */}
      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center space-x-4 text-lg">
          {/* Filter */}
          <div className="relative">
            <motion.button whileHover={{ scale: 1.05, backgroundColor: "#ffbade" ,color: "white" }} // Tailwind blue-500
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200 }}
            className=" text-[#ffbade] font-semibold px-4 py-2 rounded-md transition cursor-pointer" onClick={() => setShowFilter((v) => !v)}><FontAwesomeIcon icon={faFilter} /></motion.button>
            {showFilter && (
              <div className="absolute mt-2 p-3 bg-[#121212] rounded-md shadow-lg z-20 w-[200px]">
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)} className=" bg-[#0f0f0e] text-bold border border-[#2C2C2C] p-1 rounded w-full">
                  <option className="cursor-pointer " value="all">All</option>
                  <option className="cursor-pointer " value="completed">Completed</option>
                  <option className="cursor-pointer " value="watching">Watching</option>
                  <option className="cursor-pointer " value="watchlist">Watchlist</option>
                </select>
              </div>
            )}
          </div>

          {/* Sort */}
          <div className="relative">
            <motion.button whileHover={{ scale: 1.05, backgroundColor: "#ffbade" ,color: "white" }} // Tailwind blue-500
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200 }}
            className=" text-[#ffbade] font-semibold px-4 py-2 rounded-md transition cursor-pointer" onClick={() => setShowSort((v) => !v)}><FontAwesomeIcon icon={faSort} /></motion.button>
            {showSort && (
              <div className=" absolute mt-2 p-3 bg-[#121212] rounded-md shadow-lg z-20 w-[200px]">
                <label className="block mb-1 text-sm">Sort By</label>
                <select value={sortField} onChange={(e) => setSortField(e.target.value as any)} className=" bg-[#0f0f0e] border border-[#2C2C2C] p-1 rounded w-full mb-2">
                  <option className="cursor-pointer " value="title">Title</option>
                  <option className="cursor-pointer " value="episodes">Episodes</option>
                  <option className="cursor-pointer " value="rating">Rating</option>
                </select>
                <button onClick={() => setSortAsc((v) => !v)} className="w-full py-1 bg-[#ffbade] text-black rounded">
                  {sortAsc ? "Asc" : "Desc"}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center  text-lg">
          <input type="text" placeholder="Search items…" className="bg-transparent border-b border-[#ffbade] px-2 py-1 placeholder-[#ffbade]/80 focus:outline-none" />
          <button onClick={() => setOpen(true)} className="flex items-center space-x-1 font-semibold"><FontAwesomeIcon icon={faPlus} /><span>Add New</span></button>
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
