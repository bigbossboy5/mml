"use client";
  import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';
  import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
  import React, { useEffect, useState, useRef } from 'react';
  import { usePopupStoremang } from "../categoryp/store.tsx";
  import algoliasearch from 'algoliasearch';
  import debounce from 'lodash.debounce';
  import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
  import { faSearch } from '@fortawesome/free-solid-svg-icons/faSearch';
  
const appId = 'TKGJLOIBTI';
const apiKey = '895d86894ba7afb7ff92f0bdfdda60de';
  
  const client = algoliasearch(appId, apiKey);
  
  const Popupman = () => {
  
    interface suggestions{
      query:string,


    }
  
  
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<suggestions[]>([]);
    const [searching, setSearching] = useState(false);
    const [fetchedData, setFetchedData] = useState<any[] | null>(null);
    const { isOpen ,setClosed } = usePopupStoremang((state) => state);
    const inputRef = useRef<HTMLInputElement>(null);
    const index = client.initIndex('Manga');


    
    const searchIndex: any = client.initIndex('Manga');
  
    let cache: Record<string, any> = {};
  
    const searchManga = async (name: string) => {
      if (cache[name]) return cache[name];
      const url = `https://animedb1.p.rapidapi.com/manga?q=${name}`;
      const options = {
        method: 'GET',
        headers: {
          'x-rapidapi-key': 'dcabe5694emsh0f9b0113d117ba7p113506jsn03613a171690',
          'x-rapidapi-host': 'animedb1.p.rapidapi.com',
        },
      };
      try {
        const res = await fetch(url, options);
        const json = await res.json();
        const data = json.data;
        cache[name] = data;
        return data;
      } catch (err) {
        console.error(err);
      }
    };

    const handleSaveManga = async (manga: {
      score: number; synopsis: string;
      chapters: number; title: any; type: any; images: { jpg: { image_url: any; }; }; 
}) => {
  const mangaData = {
    title: manga.title,
    type: manga.type,
    imageUrl: manga.images?.jpg?.image_url,
    chapters: manga.chapters ?? 0,
    rating: manga.score ?? 0,        // default to 0
    description: manga.synopsis ?? "", // default to empty string
  };
  
    
      try {
        const res = await fetch('/api/manga', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mangaData),
        });
    
        const result = await res.json();
        if (result.success) {
          console.log("Saved manga to DB:", result.data);
        } else {
          console.error("Failed to save:", result.error);
        }
      } catch (err) {
        console.error("Error saving manga:", err);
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
      } catch (err) {
        console.error(err);
      }
    };
  
    const searchSuggest = debounce(async (searchTerm: string) => {
      if (searchTerm.length > 3) {
        const result = await searchManga(searchTerm);
        console.log(`fetched suggestions` ,result)
        const data = prepareAlgoliaData(result);
        await saveToAlgolia(data);
      } else {
        setSuggestions([]);
      }
    }, 3500);
  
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
          const results = await searchManga(searchTerm);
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
            className="absolute mb-[10px] pb-[10px] top-4 right-4 text-[#BABCFF] hover:text-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-500 rounded"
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
                placeholder="Search mangas…"
                className="w-full pl-4 pr-12 py-3 bg-[#1E1E1E] border border-[#2C2C2C] rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BABCFF] transition"
                aria-label="Search mangas"
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 flex items-center justify-center px-4 rounded-r-lg text-gray-400 hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#BABCFF]"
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
                    {fetchedData?.map((manga: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center bg-[#0F0F0F] border border-[#2C2C2C] rounded-lg shadow-sm overflow-hidden"
                      >
                        <img
                          src={manga.images.jpg.image_url}
                          alt={manga.name}
                          className="w-20 h-21 object-cover "
                        />
                        <div className="flex-1 px-4">
                          <h3 className="text-gray-100 font-semibold text-sm truncate">
                            {manga.title}
                          </h3>

                          <p className='mt-[5px] text-gray-100 text-sm'>{manga.type}</p>

                        </div>
                        <button
                          onClick={() => handleSaveManga(manga)}
                          className="flex items-center justify-center w-10 h-10 bg-[#BABCFF] rounded-lg text-black hover:bg-[#c1c3ff] transition mr-2 focus:outline-none focus:ring-2 focus:ring-white"
                          aria-label={`Add ${manga.name}`}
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
  
  export default Popupman;