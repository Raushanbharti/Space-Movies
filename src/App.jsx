import React, { useState, useEffect, useRef } from 'react';

const API_KEY = '9519ca45382b128a94b11a2eee102eaf'; // <-- Yahan apni TMDB API Key paste karein
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/original';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';

const GENRE_TABS = [
  { id: 'home', label: '🏠 Home Feed' },
  { id: 'scifi', label: '🚀 Space & Sci-Fi', genreId: 878 },
  { id: 'trending', label: '🔥 Trending Now', type: 'trending' },
  { id: 'bollywood', label: '🎬 Bollywood Hits', lang: 'hi' },
  { id: 'action', label: '💥 Action & Adventure', genreId: 28 },
  { id: 'horror', label: '👻 Horror & Thriller', genreId: 27 },
  { id: 'top', label: '⭐ Top Rated', type: 'top_rated' },
];

// Live Glowing Starfield & Space Canvas Component
function LiveSpaceCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create glowing stars with depth layers
    const numStars = Math.min(180, Math.floor((window.innerWidth * window.innerHeight) / 6500));
    const stars = Array.from({ length: numStars }, () => {
      const colors = ['#ffffff', '#bae6fd', '#c7d2fe', '#7dd3fc', '#e0e7ff'];
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.8 + 0.4,
        speedX: (Math.random() - 0.5) * 0.18,
        speedY: -(Math.random() * 0.25 + 0.06),
        alpha: Math.random(),
        alphaSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
        color: colors[Math.floor(Math.random() * colors.length)],
        glow: Math.random() > 0.65,
      };
    });

    // Shooting star state
    let shootingStar = null;
    let lastMeteorTime = 0;

    const render = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle Cosmic Nebula Glows
      const grad1 = ctx.createRadialGradient(
        canvas.width * 0.2,
        canvas.height * 0.18,
        10,
        canvas.width * 0.2,
        canvas.height * 0.18,
        canvas.width * 0.45
      );
      grad1.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      grad1.addColorStop(1, 'rgba(6, 10, 20, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const grad2 = ctx.createRadialGradient(
        canvas.width * 0.82,
        canvas.height * 0.72,
        10,
        canvas.width * 0.82,
        canvas.height * 0.72,
        canvas.width * 0.5
      );
      grad2.addColorStop(0, 'rgba(99, 102, 241, 0.09)');
      grad2.addColorStop(1, 'rgba(6, 10, 20, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw & animate moving glowing stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.speedX;
        s.y += s.speedY;
        s.alpha += s.alphaSpeed;

        if (s.alpha >= 1) {
          s.alpha = 1;
          s.alphaSpeed *= -1;
        } else if (s.alpha <= 0.15) {
          s.alpha = 0.15;
          s.alphaSpeed *= -1;
        }

        if (s.y < -5) s.y = canvas.height + 5;
        if (s.x < -5) s.x = canvas.width + 5;
        if (s.x > canvas.width + 5) s.x = -5;

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.color;

        if (s.glow) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#38bdf8';
        }
        ctx.fill();
        ctx.restore();
      }

      // Spawn periodic shooting star
      if (!shootingStar && time - lastMeteorTime > 4500) {
        shootingStar = {
          x: Math.random() * canvas.width * 0.8,
          y: Math.random() * canvas.height * 0.35,
          len: Math.random() * 90 + 60,
          speed: Math.random() * 7 + 8,
          alpha: 1,
        };
        lastMeteorTime = time;
      }

      if (shootingStar) {
        ctx.save();
        const tailX = shootingStar.x - shootingStar.len;
        const tailY = shootingStar.y - shootingStar.len * 0.45;
        const meteorGrad = ctx.createLinearGradient(
          shootingStar.x,
          shootingStar.y,
          tailX,
          tailY
        );
        meteorGrad.addColorStop(0, `rgba(186, 230, 253, ${shootingStar.alpha})`);
        meteorGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = meteorGrad;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();

        shootingStar.x += shootingStar.speed;
        shootingStar.y += shootingStar.speed * 0.45;
        shootingStar.alpha -= 0.018;

        if (shootingStar.alpha <= 0 || shootingStar.x > canvas.width + 120) {
          shootingStar = null;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState('home');
  const [selectedTab, setSelectedTab] = useState(GENRE_TABS[0]);

  const [trending, setTrending] = useState([]);
  const [sciFiSpace, setSciFiSpace] = useState([]);
  const [bollywood, setBollywood] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [categoryMovies, setCategoryMovies] = useState([]);
  const [loadingCategory, setLoadingCategory] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [trailerKey, setTrailerKey] = useState('');
  const [cast, setCast] = useState([]);

  const [customUrl, setCustomUrl] = useState('');
  const [activeVideoSrc, setActiveVideoSrc] = useState('');

  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('spaceMoviesWatchlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Fetch Home Feed
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [trendRes, scifiRes, bollyRes, topRes] = await Promise.all([
          fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`),
          fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=878&sort_by=popularity.desc`),
          fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_original_language=hi&sort_by=popularity.desc`),
          fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`),
        ]);

        const [trendData, scifiData, bollyData, topData] = await Promise.all([
          trendRes.json(),
          scifiRes.json(),
          bollyRes.json(),
          topRes.json(),
        ]);

        setTrending(trendData.results || []);
        setSciFiSpace(scifiData.results || []);
        setBollywood(bollyData.results || []);
        setTopRated(topData.results || []);
      } catch (err) {
        console.error('Error fetching home movies:', err);
      }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    localStorage.setItem('spaceMoviesWatchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Live Search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}`
        );
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch (err) {
        console.error('Search error:', err);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Drawer Category Navigation
  const handleSelectTab = async (tab) => {
    setSelectedTab(tab);
    setSearchQuery('');
    setMenuOpen(false);

    if (tab.id === 'home') {
      setActiveView('home');
      return;
    }

    setActiveView('genre');
    setLoadingCategory(true);
    try {
      let url = '';
      if (tab.type === 'trending') {
        url = `${BASE_URL}/trending/movie/week?api_key=${API_KEY}`;
      } else if (tab.type === 'top_rated') {
        url = `${BASE_URL}/movie/top_rated?api_key=${API_KEY}`;
      } else if (tab.lang) {
        url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_original_language=${tab.lang}&sort_by=popularity.desc`;
      } else if (tab.genreId) {
        url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${tab.genreId}&sort_by=popularity.desc`;
      }

      const res = await fetch(url);
      const data = await res.json();
      setCategoryMovies(data.results || []);
    } catch (err) {
      console.error('Category fetch error:', err);
    } finally {
      setLoadingCategory(false);
    }
  };

  // Movie Details + Trailer + Cast
  const openMovieModal = async (movie) => {
    setSelectedMovie(movie);
    setMovieDetails(null);
    setTrailerKey('');
    setCast([]);

    try {
      const [vidRes, detailRes, creditRes] = await Promise.all([
        fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movie.id}/credits?api_key=${API_KEY}`),
      ]);

      const [vidData, detailData, creditData] = await Promise.all([
        vidRes.json(),
        detailRes.json(),
        creditRes.json(),
      ]);

      const trailer = vidData.results?.find(
        (vid) => vid.site === 'YouTube' && (vid.type === 'Trailer' || vid.type === 'Teaser')
      );
      if (trailer) setTrailerKey(trailer.key);
      setMovieDetails(detailData);
      setCast((creditData.cast || []).slice(0, 8));
    } catch (err) {
      console.error('Movie modal fetch error:', err);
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

  const handlePlayCustomVideo = (e) => {
    e.preventDefault();
    const url = customUrl.trim();
    if (!url) return;

    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (ytMatch && ytMatch[1]) {
      setActiveVideoSrc(`https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`);
    } else {
      setActiveVideoSrc(url);
    }
  };

  const heroMovie = sciFiSpace[0] || trending[0];

  return (
    <div className="min-h-screen bg-[#040814] text-white pb-16 relative overflow-x-hidden">
      {/* Live Moving & Glowing Starfield Background */}
      <LiveSpaceCanvas />

      {/* Top Glassmorphic Navbar with Left 3-Line Menu */}
      <nav className="sticky top-0 z-40 bg-[#040814]/75 backdrop-blur-xl border-b border-sky-500/20 shadow-[0_4px_30px_rgba(14,165,233,0.08)] px-4 md:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-sky-950/80 border border-sky-500/30 text-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.2)] transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div
            onClick={() => handleSelectTab(GENRE_TABS[0])}
            className="text-xl md:text-2xl font-extrabold tracking-wider cursor-pointer bg-gradient-to-r from-sky-300 via-cyan-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]"
          >
            SPACE MOVIES
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search across universe..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-72 px-4 py-2 rounded-full bg-slate-900/80 backdrop-blur-md border border-sky-500/25 text-sm placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:shadow-[0_0_15px_rgba(56,189,248,0.3)] transition"
          />
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveView('watchlist');
            }}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-sm font-semibold whitespace-nowrap shadow-[0_0_18px_rgba(56,189,248,0.35)] transition"
          >
            Watchlist ({watchlist.length})
          </button>
        </div>
      </nav>

      {/* Blurred Cosmic Slide-Over Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-[#070d1f]/90 backdrop-blur-2xl border-r border-sky-500/25 shadow-[10px_0_40px_rgba(14,165,233,0.15)] p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-sky-500/20">
                <span className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-sky-300 to-indigo-400 bg-clip-text text-transparent">
                  COSMIC MENU
                </span>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-red-600 text-white flex items-center justify-center text-sm font-bold transition"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400/80 mt-5 mb-2">
                Browse Galaxies
              </p>
              <div className="space-y-1.5">
                {GENRE_TABS.map((tab) => {
                  const isActive =
                    (activeView === 'home' && tab.id === 'home') ||
                    (activeView === 'genre' && selectedTab.id === tab.id);
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSelectTab(tab)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400/80 mt-6 mb-2">
                Library & Player
              </p>
              <div className="space-y-1.5">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveView('watchlist');
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    activeView === 'watchlist'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span>🔖 My Watchlist</span>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-sky-500 text-slate-950 font-bold">
                    {watchlist.length}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveView('customPlayer');
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    activeView === 'customPlayer'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  🎞️ Custom Video Player
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-sky-500/20 text-xs text-slate-400">
              Space Movies • Live Cosmic UI
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Layer above Live Stars */}
      <main className="relative z-10">
        {searchQuery.trim() ? (
          <div className="px-4 md:px-10 pt-8">
            <h2 className="text-xl font-semibold mb-6 text-sky-200">
              Search Results for "{searchQuery}"
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
              ))}
            </div>
          </div>
        ) : activeView === 'watchlist' ? (
          <div className="px-4 md:px-10 pt-8">
            <h2 className="text-2xl font-bold mb-6 text-sky-200">🔖 My Watchlist</h2>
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
        ) : activeView === 'customPlayer' ? (
          <div className="px-4 md:px-10 pt-8 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-sky-200">🎞️ Custom Video / Short Film Player</h2>
            <p className="text-sm text-slate-400 mt-1">
              Apni kisi video, short film, ya project demo ka YouTube link ya direct .mp4 stream URL paste karein.
            </p>

            <form onSubmit={handlePlayCustomVideo} className="flex flex-col sm:flex-row gap-3 mt-5">
              <input
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=... ya direct .mp4 link"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-900/80 backdrop-blur-md border border-sky-500/30 text-sm focus:outline-none focus:border-sky-400"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(56,189,248,0.4)] transition"
              >
                ▶ Play Video
              </button>
            </form>

            {activeVideoSrc && (
              <div className="mt-6 rounded-2xl overflow-hidden border border-sky-500/30 bg-black aspect-video shadow-[0_0_35px_rgba(56,189,248,0.2)]">
                {activeVideoSrc.includes('youtube.com/embed/') ? (
                  <iframe
                    className="w-full h-full"
                    src={activeVideoSrc}
                    title="Custom Video Player"
                    allow="autoplay; encrypted-media; fullscreen"
                    allowFullScreen
                  />
                ) : (
                  <video src={activeVideoSrc} controls autoPlay className="w-full h-full" />
                )}
              </div>
            )}
          </div>
        ) : activeView === 'genre' ? (
          <div className="px-4 md:px-10 pt-8">
            <h2 className="text-2xl font-bold mb-6 text-sky-200">{selectedTab.label}</h2>
            {loadingCategory ? (
              <p className="text-sky-300 animate-pulse">Scanning space database...</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                {categoryMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Hero Banner */}
            {heroMovie && (
              <div className="relative h-[62vh] md:h-[75vh] w-full flex items-end">
                <img
                  src={`${IMG_BASE}${heroMovie.backdrop_path}`}
                  alt={heroMovie.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-45"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040814] via-[#040814]/55 to-transparent" />

                <div className="relative z-10 px-4 md:px-10 pb-12 max-w-2xl">
                  <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-400/40 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                    ✦ Featured Sci-Fi & Space
                  </span>
                  <h1 className="text-3xl md:text-5xl font-extrabold mt-3 leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                    {heroMovie.title}
                  </h1>
                  <p className="text-slate-300 text-sm md:text-base mt-3 line-clamp-3">
                    {heroMovie.overview}
                  </p>
                  <div className="flex items-center gap-4 mt-6">
                    <button
                      onClick={() => openMovieModal(heroMovie)}
                      className="px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold shadow-[0_0_25px_rgba(56,189,248,0.5)] transition"
                    >
                      ▶ Watch Trailer
                    </button>
                    <button
                      onClick={() => toggleWatchlist(heroMovie)}
                      className="px-5 py-3 rounded-xl bg-slate-900/75 backdrop-blur-md hover:bg-slate-800 border border-sky-400/30 font-semibold transition"
                    >
                      {watchlist.some((m) => m.id === heroMovie.id) ? '✓ Saved' : '+ Watchlist'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Home Rows */}
            <div className="px-4 md:px-10 space-y-10 mt-6">
              <MovieRow title="🚀 Space & Sci-Fi" movies={sciFiSpace} onSelect={openMovieModal} />
              <MovieRow title="🔥 Trending Now" movies={trending} onSelect={openMovieModal} />
              <MovieRow title="🎬 Bollywood Hits" movies={bollywood} onSelect={openMovieModal} />
              <MovieRow title="⭐ Top Rated" movies={topRated} onSelect={openMovieModal} />
            </div>
          </>
        )}
      </main>

      {/* Movie Details + Trailer + Cast Modal */}
      {selectedMovie && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto">
          <div className="bg-[#091124]/95 border border-sky-500/30 rounded-2xl max-w-3xl w-full overflow-hidden shadow-[0_0_50px_rgba(56,189,248,0.2)] my-auto">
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
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/80 text-white hover:bg-red-600 flex items-center justify-center font-bold border border-white/20"
              >
                ✕
              </button>
            </div>

            <div className="p-5 md:p-6 max-h-[55vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl md:text-2xl font-bold text-sky-100">{selectedMovie.title}</h3>
                <span className="px-3 py-1 rounded-md bg-yellow-500/20 text-yellow-300 text-sm font-bold border border-yellow-400/30">
                  ★ {selectedMovie.vote_average?.toFixed(1)} / 10
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1.5">
                <span>Release: {selectedMovie.release_date || 'N/A'}</span>
                {movieDetails?.runtime > 0 && <span>• {movieDetails.runtime} min</span>}
                {movieDetails?.genres?.map((g) => (
                  <span key={g.id} className="px-2 py-0.5 rounded bg-sky-950/80 border border-sky-500/20 text-sky-300">
                    {g.name}
                  </span>
                ))}
              </div>

              <p className="text-slate-300 text-sm mt-3 leading-relaxed">
                {selectedMovie.overview || 'No description available.'}
              </p>

              {cast.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2.5">
                    Top Cast
                  </h4>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {cast.map((person) => (
                      <div key={person.id} className="min-w-[80px] max-w-[80px] text-center">
                        <img
                          src={
                            person.profile_path
                              ? `${PROFILE_BASE}${person.profile_path}`
                              : 'https://via.placeholder.com/80x100/1e293b/94a3b8?text=Actor'
                          }
                          alt={person.name}
                          className="w-14 h-14 mx-auto rounded-full object-cover border border-sky-500/30"
                        />
                        <p className="text-[11px] font-semibold mt-1.5 truncate">{person.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{person.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => toggleWatchlist(selectedMovie)}
                  className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(56,189,248,0.4)] transition"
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
      <h2 className="text-xl font-bold mb-4 text-sky-100 drop-shadow-[0_0_8px_rgba(56,189,248,0.25)]">
        {title}
      </h2>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {movies.map((movie) => (
          <div key={movie.id} className="min-w-[155px] md:min-w-[200px]">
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
      className="group cursor-pointer rounded-xl overflow-hidden bg-slate-900/65 backdrop-blur-md border border-sky-500/20 hover:border-sky-400 hover:shadow-[0_0_25px_rgba(56,189,248,0.3)] transition transform hover:-translate-y-1.5"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={`${POSTER_BASE}${movie.poster_path}`}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 text-yellow-400 text-xs font-bold border border-yellow-400/20">
          ★ {movie.vote_average?.toFixed(1)}
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm truncate text-slate-100">{movie.title}</h3>
        <p className="text-xs text-sky-300/70 mt-0.5">
          {movie.release_date ? movie.release_date.split('-')[0] : ''}
        </p>
      </div>
    </div>
  );
}
