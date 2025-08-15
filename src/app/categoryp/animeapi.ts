

interface AnimeData {
  title: string;
  genre: string;
  tags: string[];
}

const options = {
  method: 'GET',
  headers: {
    'x-rapidapi-key': 'dcabe5694emsh0f9b0113d117ba7p113506jsn03613a171690',
    'x-rapidapi-host': 'anime-db.p.rapidapi.com'
  }
};


export const fetchAnimeData = async () => {
  const url = 'https://anime-db.p.rapidapi.com/anime?page=1000&size=25';
  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': 'dcabe5694emsh0f9b0113d117ba7p113506jsn03613a171690',
      'x-rapidapi-host': 'anime-db.p.rapidapi.com'
    }
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching anime data:', error);
    throw error;
  }
};

export const  fetchMangaData = async () => {

  const url = 'https://animedb1.p.rapidapi.com/manga?page=1000&limit=25';

  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': 'dcabe5694emsh0f9b0113d117ba7p113506jsn03613a171690',
      'x-rapidapi-host': 'animedb1.p.rapidapi.com'
    }
  };

try {
	const response = await fetch(url, options);
	const result = await response.json();
	console.log(result);
} catch (error) {
	console.error(error);
}
}


export const fetchGamesData = async () => {

  const url = 'https://api.rawg.io/api/games?page=1000&limit=25';

  const options = {
	method: 'GET',
	headers: {
		'key': '6cb50448d19f47c18f8e0c4a2dff4b79'
	}
}

try {
	const response = await fetch(url, options);
	const result = await response.json();
	console.log(result);
} catch (error) {
	console.error(error);
}


}

// https://api.rawg.io/api/games?key=6cb50448d19f47c18f8e0c4a2dff4b79&search=

export const prepareDataForAlgolia = (animeData: any) => {
  const dataArray = animeData.data; // access the data property
  return dataArray.map((anime: { _id: any; title: any; description: any; genres: any[]; image_url: any; }) => {
    return {
      objectID: anime._id,
      title: anime.title,
      description: anime.description,
      genres: anime.genres.join(', '),
      image_url: anime.image_url
    };
  });
};



export default fetchAnimeData;