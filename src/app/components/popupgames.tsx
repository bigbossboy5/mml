"use client";
import { faSearch, faXmark, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import debounce from 'lodash.debounce';
import React, { useRef, useState } from 'react';
import { usePopupStoregames } from '../categoryp/store';
import algoliasearch from 'algoliasearch';

const appId = 'TKGJLOIBTI';
const apiKey = '895d86894ba7afb7ff92f0bdfdda60de';
const client = algoliasearch(appId, apiKey);

const Popupgam = () => {
  const index = client.initIndex('Games');
  const searchIndex: any = client.initIndex('Games');

  const { isOpen, setClosed } = usePopupStoregames((state) => state);
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<{ query: string }[]>([]);
  const [fetchedData, setFetchedData] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cache: Record<string, any> = {};

  const getHighResImage = (url: string, width = 600) => {
    return url ? url.replace('/media/games/', `/media/resize/${width}/-/games/`) : '';
  };

  

  async function searchGames(name: string) {
    if (cache[name]) return cache[name];
    const url = `https://api.rawg.io/api/games?key=6cb50448d19f47c18f8e0c4a2dff4b79&search=${name}`;
    const res = await fetch(url);
    const data = await res.json();
    cache[name] = data;
    return data;
  }

  const handleSearch = async () => {
    if (!searching && searchTerm.trim()) {
      setSearching(true);
      try {
        const data = await searchGames(searchTerm.trim());
        console.log(`fetched data:`,data)
        setFetchedData(data);
      } finally {
        setSearching(false);
      }
    }
  };

  const handleSaveGame = async (game: {
    metacritic: any;
    background_image: any;
    id: any;
    name: any;
    type: any;
    genres: any;
  }) => {
    const gameData = {
      name: game.name,
      imageUrl: game.background_image,
      rating: game.metacritic,
      genres: game.genres.map((g: any) => g.name),
    };
  
    console.log("🚀 gameData to be sent:", gameData); // <-- ADD THIS
  
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gameData),
      });
  
      const result = await res.json();
      if (result.success) {
        console.log("✅ Saved game to DB:", result.data);
      } else {
        console.error("❌ Failed to save:", result.error);
      }
    } catch (err) {
      console.error("🔥 Error saving game:", err);
    }
  };
  

  const updateSuggestions = debounce(async (term: string) => {
    if (term.length > 3) {
      const response = await searchIndex.search(term);
      setSuggestions(response.hits.map((hit: any) => ({ query: hit.title })));
    } else {
      setSuggestions([]);
    }
  }, 500);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    updateSuggestions(val);
  };

  const handleSuggestionClick = (query: string) => {
    setSearchTerm(query);
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="relative w-full max-w-2xl p-8 bg-[#121212] border border-[#2C2C2C] rounded-2xl shadow-lg">
        {/* Close Button */}
        <button
          onClick={() => setClosed(false)}
          className="absolute mb-[10px] pb-[10px] top-4 right-4 text-[#FFBABB] hover:text-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-500 rounded"
          aria-label="Close search modal"
        >
          <FontAwesomeIcon icon={faXmark} size="lg" />
        </button>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="w-full mb-6">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              placeholder="Search games…"
              className="w-full pl-4 pr-12 py-3 bg-[#1E1E1E] border border-[#2C2C2C] rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FFBABB] transition"
              aria-label="Search games"
            />
            <button
              type="submit"
              className="absolute inset-y-0 right-0 flex items-center justify-center px-4 rounded-r-lg text-gray-400 hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FFBABB]"
              aria-label="Execute search"
            >
              <FontAwesomeIcon icon={faSearch} />
            </button>
          </div>
        </form>

        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <ul className="absolute w-full max-w-2xl mt-1 bg-[#1E1E1e] border border-[#2C2C2C] rounded-lg shadow-sm z-10 top-20">
            {suggestions.map((s, i) => (
              <li
                key={i}
                onClick={() => handleSuggestionClick(s.query)}
                className="px-4 py-2 cursor-pointer text-gray-100 hover:bg-[#2C2C2C] transition"
              >
                {s.query}
              </li>
            ))}
          </ul>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-1 gap-4 mt-6 max-h-[400px] overflow-auto pr-2">
          {fetchedData?.results?.map((game: any, idx: number) => (
            <div
              key={idx}
              className="flex items-center bg-[#0F0F0F] border border-[#2C2C2C] rounded-lg shadow-sm overflow-hidden"
            >
              {game.background_image && (
                <img
                  src={getHighResImage(game.background_image)}
                  alt={game.name}
                  className="w-20 h-20 object-cover"
                />
              )}
              <div className="flex-1 px-4">
                <h3 className="text-gray-100 font-semibold text-sm truncate">
                  {game.name}
                </h3>
              </div>
              <button
              onClick={() => handleSaveGame(game)}
                className="flex items-center justify-center w-10 h-10 bg-[#FFBABB] rounded-lg text-black hover:bg-[#ffc4c5] transition mr-2 focus:outline-none focus:ring-2 focus:ring-white"
                aria-label={`Add ${game.name}`}
              >
                <FontAwesomeIcon icon={faPlus} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Popupgam;
