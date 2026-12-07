import React, { useState, useEffect } from 'react';

const API_KEY = '9519ca45382b128a94b11a2eee102eaf'; // <-- Yahan apni TMDB API Key paste karein
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/original';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

export default function App() {
  const [trending, setTrending] = useState([]);
  const [sciFiSpace, setSciFiSpace] = useState([]);
  const [bollywood, setBollywood] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [trailerKey, setTrailerKey] = useState('');
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('spaceMoviesWatchlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [showWatchlist, setShowWatchlist] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [trendRes, scifiRes, bollyRes, topRes] = await Promise.all([
          fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`),
          fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=878&sort_by=popularity.desc`),
          fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_original_language=hi&sort_by=popularity.desc`),
          fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`)
        ]);

        const trendData = await trendRes.json();
        const scifiData = await scifiRes.json();
        const bollyData = await bollyRes.json();
        const topData = await topRes.json();

        setTrending(trendData.results || []);
        setSciFiSpace(scifiData.results || []);
        setBollywood(bollyData.results || []);
        setTopRated(topData.results || []);
      } catch (err) {
        console.error('Error fetching movies:', err);
      }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    localStorage.setItem('spaceMoviesWatchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const res = await fetch(
        `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}`
      );
      const data = await res.json();
      setSearchResults(data.results || []);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openMovieModal = async (movie) => {
    setSelectedMovie(movie);
    setTrailerKey('');
    try {
      const res = await fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`);
      const data = await res.json();
      const trailer = data.results?.find(
        (vid) => vid.site === 'YouTube' && (vid.type === 'Trailer' || vid.type === 'Teaser')
      );
      if (trailer) setTrailerKey(trailer.key);
    } catch (err) {
      console.error('Trailer fetch error:', err);
    }
  };

  const toggleWatchlist = (movie) => {
    const exists = watchlist.some((item) => item.id === movie.id);
    if (exists) {
      setWatchlist(watchlist.filter((item) => item.id !== movie.id));
    } else {
      setWatchlist([...watchlist, movie]);
    }
  };

  const heroMovie = sciFiSpace[0] || trending[0];

  return (
    <div className="min-h-screen bg-[#070b14] text-white pb-16">
      <nav className="sticky top-0 z-40 bg-[#070b14]/85 backdrop-blur-md border-b border-indigo-950 px-4 md:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
        <div
          onClick={() => { setShowWatchlist(false); setSearchQuery(''); }}
          className="text-2xl font-extrabold tracking-wider cursor-pointer bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent"
        >
          SPACE MOVIES
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowWatchlist(false);
            }}
            className="w-full md:w-72 px-4 py-2 rounded-full bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
          />
          <button
            onClick={() => setShowWatchlist(!showWatchlist)}
            className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold whitespace-nowrap transition"
          >
            Watchlist ({watchlist.length})
          </button>
        </div>
      </nav>

      {showWatchlist ? (
        <div className="px-4 md:px-10 pt-8">
          <h2 className="text-2xl font-bold mb-6">My Watchlist</h2>
          {watchlist.length === 0 ? (
            <p className="text-slate-400">Watchlist abhi khali hai. Kisi bhi movie par tap karke add karein.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
              {watchlist.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
              ))}
            </div>
          )}
        </div>
      ) : searchQuery.trim() ? (
        <div className="px-4 md:px-10 pt-8">
          <h2 className="text-xl font-semibold mb-6">Search Results for "{searchQuery}"</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {searchResults.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
            ))}
          </div>
        </div>
      ) : (
        <>
          {heroMovie && (
            <div className="relative h-[65vh] md:h-[75vh] w-full flex items-end">
              <img
                src={`${IMG_BASE}${heroMovie.backdrop_path}`}
                alt={heroMovie.title}
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/50 to-transparent" />

              <div className="relative z-10 px-4 md:px-10 pb-12 max-w-2xl">
                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-sky-300 border border-indigo-400/30 rounded-full">
                  Featured Sci-Fi & Space
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold mt-3 leading-tight">
                  {heroMovie.title}
                </h1>
                <p className="text-slate-300 text-sm md:text-base mt-3 line-clamp-3">
                  {heroMovie.overview}
                </p>
                <div className="flex items-center gap-4 mt-6">
                  <button
                    onClick={() => openMovieModal(heroMovie)}
                    className="px-6 py-3 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold transition"
                  >
                    ▶ Watch Trailer
                  </button>
                  <button
                    onClick={() => toggleWatchlist(heroMovie)}
                    className="px-5 py-3 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-600 font-semibold transition"
                  >
                    {watchlist.some((m) => m.id === heroMovie.id) ? '✓ Saved' : '+ Watchlist'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="px-4 md:px-10 space-y-10 mt-6">
            <MovieRow title="🚀 Space & Sci-Fi" movies={sciFiSpace} onSelect={openMovieModal} />
            <MovieRow title="🔥 Trending Now" movies={trending} onSelect={openMovieModal} />
            <MovieRow title="🎬 Bollywood Hits" movies={bollywood} onSelect={openMovieModal} />
            <MovieRow title="⭐ Top Rated" movies={topRated} onSelect={openMovieModal} />
          </div>
        </>
      )}

      {selectedMovie && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-700 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="relative bg-black aspect-video flex items-center justify-center">
              {trailerKey ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                  title="Movie Trailer"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <img
                  src={`${IMG_BASE}${selectedMovie.backdrop_path || selectedMovie.poster_path}`}
                  alt={selectedMovie.title}
                  className="w-full h-full object-cover opacity-60"
                />
              )}
              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-red-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-2xl font-bold">{selectedMovie.title}</h3>
                <span className="px-3 py-1 rounded-md bg-yellow-500/20 text-yellow-300 text-sm font-bold">
                  ★ {selectedMovie.vote_average?.toFixed(1)} / 10
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Release Date: {selectedMovie.release_date || 'N/A'}
              </p>
              <p className="text-slate-300 text-sm mt-4 leading-relaxed">
                {selectedMovie.overview || 'No description available.'}
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => toggleWatchlist(selectedMovie)}
                  className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm transition"
                >
                  {watchlist.some((m) => m.id === selectedMovie.id)
                    ? '✓ Remove from Watchlist'
                    : '+ Add to Watchlist'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MovieRow({ title, movies, onSelect }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4 text-slate-100">{title}</h2>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {movies.map((movie) => (
          <div key={movie.id} className="min-w-[160px] md:min-w-[200px]">
            <MovieCard movie={movie} onSelect={onSelect} />
          </div>
        ))}
      </div>
    </div>
  );
}

function MovieCard({ movie, onSelect }) {
  if (!movie.poster_path) return null;
  return (
    <div
      onClick={() => onSelect(movie)}
      className="group cursor-pointer rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-sky-400 transition transform hover:-translate-y-1"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={`${POSTER_BASE}${movie.poster_path}`}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/75 text-yellow-400 text-xs font-bold">
          ★ {movie.vote_average?.toFixed(1)}
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          {movie.release_date ? movie.release_date.split('-')[0] : ''}
        </p>
      </div>
    </div>
  );
}
