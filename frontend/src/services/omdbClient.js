import axios from 'axios'

const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY || 'a081ffa3'
const OMDB_BASE_URL = 'https://www.omdbapi.com'

const omdb = axios.create({
  baseURL: OMDB_BASE_URL,
  timeout: 12000,
})

// Curated list of popular IMDb IDs for the "popular movies" section
const POPULAR_IMDB_IDS = [
  'tt0111161', // Shawshank Redemption
  'tt0068646', // The Godfather
  'tt0468569', // The Dark Knight
  'tt0071562', // The Godfather Part II
  'tt0050083', // 12 Angry Men
  'tt0108052', // Schindler's List
  'tt0167260', // The Lord of the Rings: Return of the King
  'tt0110912', // Pulp Fiction
  'tt0120737', // The Lord of the Rings: Fellowship of the Ring
  'tt0816692', // Interstellar
  'tt0076759', // Star Wars
  'tt0137523', // Fight Club
  'tt0109830', // Forrest Gump
  'tt0120815', // Saving Private Ryan
  'tt0114369', // Se7en
  'tt0317248', // City of God
  'tt0118799', // Life is Beautiful
  'tt0245429', // Spirited Away
  'tt0120586', // American History X
  'tt0133093', // The Matrix
]

// Fetch a single movie by OMDB ID
export async function omdbGetById(imdbId) {
  const { data } = await omdb.get('/', {
    params: { i: imdbId, plot: 'full', apikey: OMDB_API_KEY },
  })
  if (data.Response === 'False') throw new Error(data.Error || 'Movie not found')
  return data
}

// Search movies by query
export async function omdbSearch(query, page = 1) {
  const { data } = await omdb.get('/', {
    params: { s: query, type: 'movie', page, apikey: OMDB_API_KEY },
  })
  if (data.Response === 'False') throw new Error(data.Error || 'No results found')
  return data
}

// Get popular movies (using curated IMDB IDs)
export async function omdbPopular(page = 1) {
  const itemsPerPage = 10
  const start = (page - 1) * itemsPerPage
  const ids = POPULAR_IMDB_IDS.slice(start, start + itemsPerPage)
  if (!ids.length) return { Search: [], totalResults: POPULAR_IMDB_IDS.length, page }

  // Fetch all in parallel for speed
  const movies = await Promise.all(ids.map(id => omdbGetById(id).catch(() => null)))
  return {
    Search: movies.filter(Boolean),
    totalResults: POPULAR_IMDB_IDS.length,
    page,
  }
}

// Search for a genre by searching genre name as a keyword
export async function omdbSearchByGenre(genre, page = 1) {
  return omdbSearch(genre, page)
}

// Map a basic OMDB search result (from ?s=) to our movie shape
export function mapOmdbSearchToMovie(item) {
  return {
    id: item.imdbID,
    tmdbId: item.imdbID,
    imdbId: item.imdbID,
    title: item.Title,
    poster: item.Poster !== 'N/A' ? item.Poster : null,
    posterPath: item.Poster !== 'N/A' ? item.Poster : null,
    backdrop: null,
    backdropPath: null,
    rating: 0,
    voteAverage: 0,
    release_date: item.Year,
    releaseDate: item.Year,
    year: item.Year ? parseInt(item.Year) : null,
    genre: '',
    genres: [],
    runtime: 0,
    duration: '',
    description: '',
    overview: '',
    popularity: 0,
    originalLanguage: 'en',
  }
}

// Map a full OMDB detail response to our movie shape
export function mapOmdbToMovie(item) {
  if (!item || !item.imdbID) return null
  const rating = item.imdbRating && item.imdbRating !== 'N/A' ? parseFloat(item.imdbRating) : 0
  const genreList = item.Genre && item.Genre !== 'N/A' ? item.Genre.split(', ') : []
  const votes = item.imdbVotes && item.imdbVotes !== 'N/A'
    ? parseInt(item.imdbVotes.replace(/,/g, ''))
    : 0

  return {
    id: item.imdbID,
    tmdbId: item.imdbID,
    imdbId: item.imdbID,
    title: item.Title,
    poster: item.Poster !== 'N/A' ? item.Poster : null,
    posterPath: item.Poster !== 'N/A' ? item.Poster : null,
    backdrop: null,
    backdropPath: null,
    rating,
    voteAverage: rating,
    release_date: item.Released || item.Year,
    releaseDate: item.Released || item.Year,
    year: item.Year ? parseInt(item.Year) : null,
    genre: item.Genre !== 'N/A' ? item.Genre : '',
    genres: genreList,
    runtime: item.Runtime && item.Runtime !== 'N/A' ? parseInt(item.Runtime) : 0,
    duration: item.Runtime && item.Runtime !== 'N/A' ? item.Runtime : '',
    description: item.Plot && item.Plot !== 'N/A' ? item.Plot : '',
    overview: item.Plot && item.Plot !== 'N/A' ? item.Plot : '',
    popularity: votes / 100000,
    originalLanguage: item.Language ? item.Language.split(', ')[0].toLowerCase().slice(0, 2) : 'en',
  }
}

// Map OMDB detail to the "details" shape (includes cast, director, etc.)
export function mapOmdbToDetails(item) {
  const base = mapOmdbToMovie(item)
  return {
    ...base,
    director: item.Director !== 'N/A' ? item.Director : null,
    cast: item.Actors && item.Actors !== 'N/A'
      ? item.Actors.split(', ').map(name => ({ name, character: '' }))
      : [],
    writers: item.Writer && item.Writer !== 'N/A' ? item.Writer.split(', ') : [],
    producers: [],
    tagline: item.Awards && item.Awards !== 'N/A' ? item.Awards : '',
    status: 'Released',
    keywords: [],
    budget: 0,
    revenue: 0,
    voteCount: item.imdbVotes && item.imdbVotes !== 'N/A'
      ? parseInt(item.imdbVotes.replace(/,/g, ''))
      : 0,
    spokenLanguages: item.Language && item.Language !== 'N/A' ? item.Language.split(', ') : [],
    productionCountries: item.Country && item.Country !== 'N/A' ? item.Country.split(', ') : [],
  }
}

export function hasOmdbKey() {
  return Boolean(OMDB_API_KEY)
}
