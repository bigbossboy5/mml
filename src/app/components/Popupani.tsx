"use client";
  import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';
  import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
  import React, { useEffect, useState, useRef } from 'react';
  import { usePopupStore } from "../categoryp/store.tsx";
  import algoliasearch from 'algoliasearch';
  import debounce from 'lodash.debounce';
  import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
  import { faSearch } from '@fortawesome/free-solid-svg-icons/faSearch';
  
  const appId = 'TKGJLOIBTI';
  const apiKey = '895d86894ba7afb7ff92f0bdfdda60de';
  
  const client = algoliasearch(appId, apiKey);
  
  const Popupani = () => {
  
    interface suggestions{
      query:string,


    }
  
  
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<suggestions[]>([]);
    const [searching, setSearching] = useState(false);
    const [fetchedData, setFetchedData] = useState<any[] | null>(null);
    const { isOpen ,setClosed } = usePopupStore((state) => state);
   
   
    const inputRef = useRef<HTMLInputElement>(null);
    

    

    let indexName = 'Anime'

    const searchClient = algoliasearch(appId, apiKey);
  
    const searchIndex: any = client.initIndex(indexName );
  
    const index: any = client.initIndex(indexName);
  
    let cache: Record<string, any> = {};
  
    const searchAnime = async (name: string) => {
      try {
        const url = `https://animedb1.p.rapidapi.com/anime?q=${name}&limit=25&order_by=popularity`;
        const options = {
          method: 'GET',
          headers: {
            'x-rapidapi-key': 'dcabe5694emsh0f9b0113d117ba7p113506jsn03613a171690',
            'x-rapidapi-host': 'animedb1.p.rapidapi.com'
          }
        };
        const response = await fetch(url, options);
        const json = await response.json();
    
        const data = json.data; // ✅ This is what you want
        cache[name] = data
        return Array.isArray(data) ? data : []; // ✅ Always return an array
      } catch (error) {
        console.error(error);
        return [];
      }
    };
    
  

    const handleSaveAnime = async (anime: {
      synopsis: string;
      score: number;
      episodes: number; title: any; type: any; images: { jpg: { image_url: any; }; }; 
}) => {
      const animeData = {
        title: anime.title,
        type: anime.type,
        imageUrl: anime.images?.jpg?.image_url,
        episodes:anime.episodes,
        rating:anime.score,
        description :anime.synopsis,
      };
    
      try {
        const res = await fetch('/api/anime', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(animeData),
        });
    
        const result = await res.json();
        if (result.success) {
          console.log("Saved anime to DB:", result.data);
        } else {
          console.error("Failed to save:", result.error);
        }
      } catch (err) {
        console.error("Error saving anime:", err);
      }
    };
    


    const prepareAlgoliaData = (data: any[]) => {
      return data.map(item => ({
        objectID: item.mal_id,
        title: item.title || 'Unknown Title',
      }));
    };
  
    const saveToAlgolia = async (data: any[]) => {
      try {
        await index.saveObjects(data);
        console.log(`data undexed succesfully`)
      } catch (err) {
        console.error(err);
      }
    };
  
    const searchSuggest = debounce(async (searchTerm: string) => {
      if (searchTerm.length > 3) {
        const result = await searchAnime(searchTerm);
        console.log(`fetched suggestions` ,result)
        const data = prepareAlgoliaData(result);
        await saveToAlgolia(data);

      } else {
        setSuggestions([]);
      }
    }, 3000);
  
    const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchTerm(value);
      if (value.length > 3) {
        searchSuggest(value);
        const response = await index.search(value);
        console.log(`fetched suggestions `,response)
        const hits = response.hits.map((hit: any) => ({
          query: hit.name || hit.title
        }));
        setSuggestions(
          response.hits.map((hit: any) => {
            let title = '';
        
            if (typeof hit.title === 'string') {
              title = hit.title;
            } else if (typeof hit.title === 'object' && hit.title !== null) {
              title = hit.title.title || hit.title.english || hit.title.romaji || hit.title.native || 'Unknown Title';
            } else {
              title = 'Unknown Title';
            }
        
            return { query: title };
          })
        );
        
      }
    };
  
    const handleSearch = async () => {
      if (!searching) {
        setSearching(true);
        try {
          const results = await searchAnime(searchTerm);
          setFetchedData(results);
          console.log(`fetcheddata`,results)
        } finally {
          setSearching(false);
        }
      }
    };
  
    const handleSuggestionClick = (text: string) => {
      setSearchTerm(text);
      setSuggestions([]);
    };
    
  
  
    
      const updateSuggestions = debounce(async (searchTerm: string) => {
        if (searchTerm.length > 3) {
          const response = await searchIndex.search(searchTerm);

          setSuggestions(response.hits.map((hit: any) => ({ query: hit.title })));

        } else {
          setSuggestions([]);
        }
      }, 500);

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
            className="absolute mb-[10px] pb-[10px] top-4 right-4 text-[#ffbade] hover:text-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-500 rounded"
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
                onChange={handleChange}
                placeholder="Search animes…"
                className="w-full pl-4 pr-12 py-3 bg-[#1E1E1E] border border-[#2C2C2C] rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ffbade] transition"
                aria-label="Search animes"
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 flex items-center justify-center px-4 rounded-r-lg text-gray-400 hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ffbade]"
                aria-label="Execute search"
              >
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </div>
          </form>
  
          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && (
            <ul className="absolute w-full max-w-2xl mt-1 bg-[#1E1E1e] border border-[#2C2C2C] rounded-lg shadow-sm z-10 top-20 text-white">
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
                    {fetchedData?.map((anime: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center bg-[#0F0F0F] border border-[#2C2C2C] rounded-lg shadow-sm overflow-hidden"
                      >
                        <img
                          src={anime.images.jpg.image_url}
                          alt={anime.name}
                          className="w-20 h-21 object-cover "
                        />
                        <div className="flex-1 px-4">
                          <h3 className="text-gray-100 font-semibold text-sm truncate">
                            {anime.title}
                          </h3>

                          <p className='mt-[5px] text-gray-100 text-sm'>{anime.type}</p>

                        </div>
                        <button
                          onClick={() => handleSaveAnime(anime)}
                          className="flex items-center justify-center w-10 h-10 bg-[#ffbade] rounded-lg text-black hover:bg-pink-400 transition mr-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                          aria-label={`Add ${anime.name}`}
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
  
  export default Popupani;