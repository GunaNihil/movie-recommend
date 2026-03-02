import React, { useState, useEffect } from 'react'
import { useMovies } from '../context/MovieContext'
import movieService from '../services/movieService'
import MovieGrid from '../components/movie/MovieGrid'
import LoadingSpinner from '../components/common/LoadingSpinner'

const TrendingPage = () => {
  const { watchlist, addToWatchlist, removeFromWatchlist } = useMovies()
  const [trendingMovies, setTrendingMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchTrendingMovies = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching trending movies from API...')
        const response = await movieService.getTrendingMovies(1)
        console.log('Trending movies response:', response)
        setTrendingMovies(response.movies || [])
      } catch (err) {
        console.error('Error fetching trending movies:', err)
        setError('Failed to load trending movies')
        setTrendingMovies([])
      } finally {
        setLoading(false)
      }
    }

    fetchTrendingMovies()
  }, [])

  const handleAddToWatchlist = (movie) => {
    addToWatchlist(movie)
  }

  const handleRemoveFromWatchlist = (movieId) => {
    removeFromWatchlist(movieId)
  }

  const isInWatchlist = (movieId) => {
    return watchlist.some(movie => movie.id === movieId || movie.tmdbId === movieId)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Error Loading Trending Movies</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">🔥 Trending Movies</h1>
          <p className="text-xl text-gray-300">
            The most popular and highly-rated movies right now
          </p>
        </div>
        
        <MovieGrid
          movies={trendingMovies}
          onAddToWatchlist={handleAddToWatchlist}
          onRemoveFromWatchlist={handleRemoveFromWatchlist}
          isInWatchlist={isInWatchlist}
          emptyMessage="No trending movies available"
        />
      </div>
    </div>
  )
}

export default TrendingPage
