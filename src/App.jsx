import React, { useState, useEffect, useRef } from 'react';

const API_KEY = '9519ca45382b128a94b11a2eee102eaf'; // <-- Yahan apni TMDB API Key paste karein
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/original';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';

const GENRE_TABS = [
  { id: 'home', label: '🏠 Home Universe' },
  { id: 'scifi', label: '🚀 Space & Sci-Fi', genreId: 878 },
  { id: 'trending', label: '🔥 Trending Now', type: 'trending' },
  { id: 'bollywood', label: '🎬 Bollywood Hits', lang: 'hi' },
  { id: 'action', label: '💥 Action & Thrills', genreId: 28 },
  { id: 'horror', label: '👻 Horror & Mystery', genreId: 27 },
  { id: 'animation', label: '✨ Anime & Animation', genreId: 16 },
  { id: 'top', label: '⭐ All-Time Top Rated', type: 'top_rated' },
];

// Legal Public Domain Full-Length Movies (Archive.org Embeds)
const FULL_FREE_MOVIES = [
  {
    id: 'pd-1',
    title: 'Plan 9 from Outer Space (Full Movie)',
    year: '1957',
    duration: '1h 19m',
    genre: 'Sci-Fi / Space Classic',
    overview: 'Aliens resurrect dead humans as zombies to stop humanity from creating a doomsday weapon that could destroy the universe.',
    embedUrl: 'https://archive.org/embed/Plan_9_from_Outer_Space_1959',
  },
  {
    id: 'pd-2',
    title: 'Voyage to the Prehistoric Planet (Full Movie)',
    year: '1965',
    duration: '1h 18m',
    genre: 'Space Exploration',
    overview: 'Astronauts land on Venus and encounter giant prehistoric creatures and alien landscapes in this classic space expedition.',
    embedUrl: 'https://archive.org/embed/Voyage_to_the_Prehistoric_Planet',
  },
  {
    id: 'pd-3',
    title: 'Night of the Living Dead (Full Movie)',
    year: '1968',
    duration: '1h 36m',
    genre: 'Horror / Thriller Classic',
    overview: 'A group of strangers barricade themselves in a rural farmhouse as mysterious radiation brings the dead back to life.',
    embedUrl: 'https://archive.org/embed/night_of_the_living_dead',
  },
  {
    id: 'pd-4',
    title: 'The Brain That Wouldn’t Die (Full Movie)',
    year: '1962',
    duration: '1h 22m',
    genre: 'Sci-Fi / Horror',
    overview: 'A scientist keeps his fiancée’s severed head alive in a laboratory while searching for a new body.',
    embedUrl: 'https://archive.org/embed/TheBrainThatWouldntDie',
  },
];

// Circular Animated Rating Ring
function RatingRing({ score, size = 40 }) {
  const percentage = Math.round((score || 0) * 10);
  const strokeWidth = 3.2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const ringColor =
    percentage >= 75 ? '#38bdf8' : percentage >= 55 ? '#818cf8' : '#f43f5e';

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full bg-slate-950/85 backdrop-blur-md shadow-[0_0_12px_rgba(56,189,248,0.35)]"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(148, 163, 184, 0.2)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <span className="absolute text-[10px] font-extrabold text-white">
        {percentage}%
      </span>
    </div>
  );
}

// Interactive Live Starfield + Cosmic Waves Canvas
function LiveSpaceCanvas({ warpSpeed }) {
  const canvasRef = useRef(null);
  const warpRef = useRef(warpSpeed);

  useEffect(() => {
    warpRef.current = warpSpeed;
  }, [warpSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const pointer = { x: -9999, y: -9999 };

    const handleMove = (e) => {
      if (e.touches && e.touches[0]) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
      } else {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
    };

    const handleLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const numStars = Math.min(200, Math.floor((window.innerWidth * window.innerHeight) / 5800));
    const colors = ['#ffffff', '#7dd3fc', '#bae6fd', '#a5b4fc', '#c4b5fd'];

    const stars = Array.from({ length: numStars }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.9 + 0.5,
      baseSpeedY: -(Math.random() * 0.3 + 0.08),
      baseSpeedX: (Math.random() - 0.5) * 0.16,
      alpha: Math.random(),
      alphaDir: Math.random() > 0.5 ? 0.015 : -0.015,
      color: colors[Math.floor(Math.random() * colors.length)],
      glow: Math.random() > 0.55,
    }));

    let shootingStar = null;
    let lastMeteor = 0;
    let wavePhase = 0;

    const render = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mult = warpRef.current ? 9 : 1;

      const orb1 = ctx.createRadialGradient(
        canvas.width * 0.18,
        canvas.height * 0.2,
        10,
        canvas.width * 0.18,
        canvas.height * 0.2,
        canvas.width * 0.45
      );
      orb1.addColorStop(0, 'rgba(14, 165, 233, 0.11)');
      orb1.addColorStop(1, 'rgba(4, 8, 20, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const orb2 = ctx.createRadialGradient(
        canvas.width * 0.85,
        canvas.height * 0.75,
        10,
        canvas.width * 0.85,
        canvas.height * 0.75,
        canvas.width * 0.5
      );
      orb2.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
      orb2.addColorStop(1, 'rgba(4, 8, 20, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      wavePhase += warpRef.current ? 0.045 : 0.014;
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        const baseY = canvas.height - (w === 0 ? 55 : 35);
        ctx.moveTo(0, canvas.height);
        for (let x = 0; x <= canvas.width; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.004 + wavePhase + w * 1.6) * 18 +
            Math.cos(x * 0.009 - wavePhase) * 8;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(canvas.width, canvas.height);
        ctx.closePath();
        ctx.fillStyle =
          w === 0 ? 'rgba(56, 189, 248, 0.045)' : 'rgba(99, 102, 241, 0.055)';
        ctx.fill();
      }

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.baseSpeedX * mult;
        s.y += s.baseSpeedY * mult;
        s.alpha += s.alphaDir;

        if (s.alpha >= 1) {
          s.alpha = 1;
          s.alphaDir *= -1;
        } else if (s.alpha <= 0.15) {
          s.alpha = 0.15;
          s.alphaDir *= -1;
        }

        if (s.y < -10) s.y = canvas.height + 10;
        if (s.x < -10) s.x = canvas.width + 10;
        if (s.x > canvas.width + 10) s.x = -10;

        const dx = pointer.x - s.x;
        const dy = pointer.y - s.y;
        const dist = Math.hypot(dx, dy);
        const nearPointer = dist < 130;

        if (nearPointer) {
          ctx.save();
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 130) * 0.35})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = nearPointer ? 1 : s.alpha;

        if (warpRef.current) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.radius;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x, s.y + 18);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, nearPointer ? s.radius * 1.7 : s.radius, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          if (s.glow || nearPointer) {
            ctx.shadowBlur = nearPointer ? 16 : 10;
            ctx.shadowColor = '#38bdf8';
          }
          ctx.fill();
        }
        ctx.restore();
      }

      if (!shootingStar && time - lastMeteor > 4000) {
        shootingStar = {
          x: Math.random() * canvas.width * 0.75,
          y: Math.random() * canvas.height * 0.3,
          len: Math.random() * 100 + 65,
          speed: Math.random() * 7 + 9,
          alpha: 1,
        };
        lastMeteor = time;
      }

      if (shootingStar) {
        ctx.save();
        const tx = shootingStar.x - shootingStar.len;
        const ty = shootingStar.y - shootingStar.len * 0.42;
        const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tx, ty);
        grad.addColorStop(0, `rgba(224, 242, 254, ${shootingStar.alpha})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();

        shootingStar.x += shootingStar.speed;
        shootingStar.y += shootingStar.speed * 0.42;
        shootingStar.alpha -= 0.017;

        if (shootingStar.alpha <= 0 || shootingStar.x > canvas.width + 140) {
          shootingStar = null;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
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
  const [warpSpeed, setWarpSpeed] = useState(false);
  const [activeView, setActiveView] = useState('home');
  const [selectedTab, setSelectedTab] = useState(GENRE_TABS[0]);

  const [trending, setTrending] = useState([]);
  const [sciFiSpace, setSciFiSpace] = useState([]);
  const [bollywood, setBollywood] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [categoryMovies, setCategoryMovies] = useState([]);
  const [loadingCategory, setLoadingCategory] = useState(false);

  const [heroIndex, setHeroIndex] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [movieVideos, setMovieVideos] = useState([]);
  const [activeVideoKey, setActiveVideoKey] = useState('');
  const [cast, setCast] = useState([]);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [watchProviders, setWatchProviders] = useState([]);

  const [activeFullMovie, setActiveFullMovie] = useState(FULL_FREE_MOVIES[0]);

  const [customUrl, setCustomUrl] = useState('');
  const [activeVideoSrc, setActiveVideoSrc] = useState('');

  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('spaceMoviesWatchlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [recentHistory, setRecentHistory] = useState(() => {
    const saved = localStorage.getItem('spaceMoviesHistory');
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

  useEffect(() => {
    localStorage.setItem('spaceMoviesHistory', JSON.stringify(recentHistory));
  }, [recentHistory]);

  // Auto-Rotate Hero Spotlight
  const heroPool = sciFiSpace.length > 0 ? sciFiSpace.slice(0, 5) : trending.slice(0, 5);
  useEffect(() => {
    if (heroPool.length <= 1 || activeView !== 'home' || searchQuery.trim()) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroPool.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [heroPool.length, activeView, searchQuery]);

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
    }, 380);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Category Selection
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

  // Open Modal with Multi-Language Video Fallback + OTT Providers + Cast + Similar
  const openMovieModal = async (movie) => {
    setSelectedMovie(movie);
    setMovieDetails(null);
    setMovieVideos([]);
    setActiveVideoKey('');
    setCast([]);
    setSimilarMovies([]);
    setWatchProviders([]);

    setRecentHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== movie.id);
      return [movie, ...filtered].slice(0, 12);
    });

    try {
      const [vidRes, detailRes, creditRes, simRes, provRes] = await Promise.all([
        fetch(
          `${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}&include_video_language=en,hi,null`
        ),
        fetch(`${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movie.id}/credits?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movie.id}/similar?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movie.id}/watch/providers?api_key=${API_KEY}`),
      ]);

      const [vidData, detailData, creditData, simData, provData] = await Promise.all([
        vidRes.json(),
        detailRes.json(),
        creditRes.json(),
        simRes.json(),
        provRes.json(),
      ]);

      const ytVideos = (vidData.results || []).filter((v) => v.site === 'YouTube');
      // Sort so official Trailers & Teasers come first, followed by Clips/Featurettes
      ytVideos.sort((a, b) => {
        const priority = { Trailer: 1, Teaser: 2, Clip: 3, Featurette: 4 };
        return (priority[a.type] || 5) - (priority[b.type] || 5);
      });

      setMovieVideos(ytVideos);
      if (ytVideos.length > 0) {
        setActiveVideoKey(ytVideos[0].key);
      }

      setMovieDetails(detailData);
      setCast((creditData.cast || []).slice(0, 8));
      setSimilarMovies((simData.results || []).slice(0, 8));

      // Get India (IN) or US streaming providers
      const regionData = provData.results?.IN || provData.results?.US;
      if (regionData?.flatrate) {
        setWatchProviders(regionData.flatrate);
      }
    } catch (err) {
      console.error('Movie modal fetch error:', err);
    }
  };

  const handleSurpriseMe = () => {
    const pool = [...sciFiSpace, ...trending, ...bollywood];
    if (pool.length === 0) return;
    const randomMovie = pool[Math.floor(Math.random() * pool.length)];
    setMenuOpen(false);
    openMovieModal(randomMovie);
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

  const currentHero = heroPool[heroIndex];

  return (
    <div className="min-h-screen bg-[#030712] text-white pb-16 relative overflow-x-hidden selection:bg-sky-400 selection:text-slate-950">
      <LiveSpaceCanvas warpSpeed={warpSpeed} />

      {/* Top Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 bg-[#030712]/75 backdrop-blur-2xl border-b border-sky-500/20 shadow-[0_8px_32px_rgba(2,132,199,0.12)]">
        <div className="px-4 md:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Left 3-Line Menu Button */}
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="group p-2.5 rounded-xl bg-slate-900/90 hover:bg-sky-500/20 border border-sky-500/35 text-sky-300 shadow-[0_0_18px_rgba(56,189,248,0.22)] active:scale-95 transition"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h12M4 18h16" />
              </svg>
            </button>

            <div
              onClick={() => handleSelectTab(GENRE_TABS[0])}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
              <span className="text-xl md:text-2xl font-black tracking-wider bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(56,189,248,0.5)]">
                SPACE MOVIES
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <input
                type="text"
                placeholder="Search movies, sci-fi, actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-9 py-2 rounded-full bg-slate-900/85 backdrop-blur-md border border-sky-500/30 text-sm placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:shadow-[0_0_20px_rgba(56,189,248,0.3)] transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setSearchQuery('');
                setActiveView('fullMovies');
              }}
              className="px-3.5 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-bold whitespace-nowrap transition"
            >
              ▶ Full Movies
            </button>

            <button
              onClick={() => {
                setSearchQuery('');
                setActiveView('watchlist');
              }}
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-xs font-bold whitespace-nowrap shadow-[0_0_20px_rgba(56,189,248,0.35)] active:scale-95 transition"
            >
              🔖 {watchlist.length}
            </button>
          </div>
        </div>

        {/* Quick Interactive Genre Pills Strip */}
        <div className="px-4 md:px-10 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {GENRE_TABS.map((tab) => {
            const isActive =
              !searchQuery.trim() &&
              ((activeView === 'home' && tab.id === 'home') ||
                (activeView === 'genre' && selectedTab.id === tab.id));
            return (
              <button
                key={tab.id}
                onClick={() => handleSelectTab(tab)}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                  isActive
                    ? 'bg-sky-400 text-slate-950 border-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.45)]'
                    : 'bg-slate-900/70 text-slate-300 border-sky-500/20 hover:border-sky-400/50 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Blurred Cosmic Slide-Over Left Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <aside className="relative z-10 w-76 max-w-[84vw] h-full bg-[#060c1d]/92 backdrop-blur-2xl border-r border-sky-500/30 shadow-[12px_0_45px_rgba(14,165,233,0.2)] p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-sky-500/20">
                <div>
                  <span className="text-lg font-black tracking-wider bg-gradient-to-r from-sky-300 to-indigo-400 bg-clip-text text-transparent">
                    COSMIC COMMAND
                  </span>
                  <p className="text-[11px] text-slate-400">Trailers • Full Classics • Player</p>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-red-600 text-white flex items-center justify-center text-sm font-bold transition"
                >
                  ✕
                </button>
              </div>

              {/* Interactive Controls */}
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveView('fullMovies');
                    setMenuOpen(false);
                  }}
                  className={`w-full py-2.5 px-3.5 rounded-xl border text-sm font-bold flex items-center justify-between transition ${
                    activeView === 'fullMovies'
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-300'
                  }`}
                >
                  <span>🎞️ Full Free Movies (1.5h+)</span>
                  <span className="text-xs">Play →</span>
                </button>

                <button
                  onClick={handleSurpriseMe}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-sky-500/25 to-indigo-500/25 hover:from-sky-500/35 hover:to-indigo-500/35 border border-sky-400/40 text-sky-200 text-sm font-bold flex items-center justify-between transition"
                >
                  <span>🎲 Surprise Me (Random)</span>
                  <span className="text-xs text-sky-400">Go →</span>
                </button>

                <button
                  onClick={() => setWarpSpeed(!warpSpeed)}
                  className={`w-full py-2.5 px-3.5 rounded-xl border text-sm font-semibold flex items-center justify-between transition ${
                    warpSpeed
                      ? 'bg-indigo-600/35 border-indigo-400 text-indigo-200 shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                      : 'bg-slate-900/70 border-slate-700/80 text-slate-300 hover:border-sky-500/40'
                  }`}
                >
                  <span>⚡ Hyper-Warp Stars</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-950/80">
                    {warpSpeed ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>

              {/* Categories */}
              <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400/80 mt-6 mb-2">
                Galaxies & Genres
              </p>
              <div className="space-y-1">
                {GENRE_TABS.map((tab) => {
                  const isActive =
                    (activeView === 'home' && tab.id === 'home') ||
                    (activeView === 'genre' && selectedTab.id === tab.id);
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSelectTab(tab)}
                      className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Personal Library */}
              <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400/80 mt-6 mb-2">
                My Space Station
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
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span>🔖 Saved Watchlist</span>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-sky-400 text-slate-950 font-bold">
                    {watchlist.length}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveView('history');
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    activeView === 'history'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span>🕒 Recently Viewed</span>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
                    {recentHistory.length}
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
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  🔗 Custom Stream URL Player
                </button>
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-sky-500/20 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Space Movies Pro</span>
              <span className="text-sky-400">● Live</span>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Layer */}
      <main className="relative z-10">
        {searchQuery.trim() ? (
          <div className="px-4 md:px-10 pt-8">
            <h2 className="text-xl font-bold mb-6 text-sky-200">
              Search Results for "{searchQuery}"
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
              ))}
            </div>
          </div>
        ) : activeView === 'fullMovies' ? (
          /* Full-Length Legal Public Domain Movies Player View */
          <div className="px-4 md:px-10 pt-8 max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full">
                  100% Free & Legal Public Domain Cinema
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold mt-2 text-sky-100">
                  {activeFullMovie.title}
                </h2>
              </div>
              <span className="text-xs text-slate-400">
                {activeFullMovie.year} • {activeFullMovie.duration} • {activeFullMovie.genre}
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-sky-500/35 bg-black aspect-video shadow-[0_0_45px_rgba(56,189,248,0.22)]">
              <iframe
                key={activeFullMovie.id}
                src={activeFullMovie.embedUrl}
                title={activeFullMovie.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>

            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              {activeFullMovie.overview}
            </p>

            <h3 className="text-lg font-bold mt-8 mb-4 text-sky-200">
              Select Another Full Movie to Watch
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FULL_FREE_MOVIES.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveFullMovie(item)}
                  className={`text-left p-4 rounded-2xl border transition ${
                    activeFullMovie.id === item.id
                      ? 'bg-sky-500/20 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)]'
                      : 'bg-slate-900/70 border-sky-500/20 hover:border-sky-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-white">{item.title}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                      {item.duration}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.overview}</p>
                </button>
              ))}
            </div>
          </div>
        ) : activeView === 'watchlist' ? (
          <div className="px-4 md:px-10 pt-8">
            <h2 className="text-2xl font-bold mb-6 text-sky-200">🔖 My Watchlist</h2>
            {watchlist.length === 0 ? (
              <p className="text-slate-400">Watchlist abhi khali hai. Kisi bhi movie par tap karke save karein.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                {watchlist.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
                ))}
              </div>
            )}
          </div>
        ) : activeView === 'history' ? (
          <div className="px-4 md:px-10 pt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-sky-200">🕒 Recently Viewed</h2>
              {recentHistory.length > 0 && (
                <button
                  onClick={() => setRecentHistory([])}
                  className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30"
                >
                  Clear History
                </button>
              )}
            </div>
            {recentHistory.length === 0 ? (
              <p className="text-slate-400">Abhi tak aapne koi movie open nahi ki hai.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                {recentHistory.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} onSelect={openMovieModal} />
                ))}
              </div>
            )}
          </div>
        ) : activeView === 'customPlayer' ? (
          <div className="px-4 md:px-10 pt-8 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-sky-200">🔗 Custom Stream URL Player</h2>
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
              <div className="mt-6 rounded-2xl overflow-hidden border border-sky-500/35 bg-black aspect-video shadow-[0_0_40px_rgba(56,189,248,0.25)]">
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
              <p className="text-sky-300 animate-pulse">Scanning deep space database...</p>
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
            {/* Auto-Rotating Cosmic Hero Carousel */}
            {currentHero && (
              <div className="relative h-[64vh] md:h-[76vh] w-full flex items-end overflow-hidden">
                <img
                  key={currentHero.id}
                  src={`${IMG_BASE}${currentHero.backdrop_path}`}
                  alt={currentHero.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-50 scale-105 transition-all duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/55 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/90 via-transparent to-transparent" />

                <div className="relative z-10 px-4 md:px-10 pb-12 w-full flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-3">
                      <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-400/40 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                        ✦ Cosmic Spotlight #{heroIndex + 1}
                      </span>
                      <RatingRing score={currentHero.vote_average} size={38} />
                    </div>

                    <h1 className="text-3xl md:text-5xl font-black mt-3 leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
                      {currentHero.title}
                    </h1>
                    <p className="text-slate-300 text-sm md:text-base mt-3 line-clamp-3">
                      {currentHero.overview}
                    </p>
                    <div className="flex flex-wrap items-center gap-3.5 mt-6">
                      <button
                        onClick={() => openMovieModal(currentHero)}
                        className="px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold shadow-[0_0_25px_rgba(56,189,248,0.55)] active:scale-95 transition"
                      >
                        ▶ Watch Trailer & Info
                      </button>
                      <button
                        onClick={() => toggleWatchlist(currentHero)}
                        className="px-5 py-3 rounded-xl bg-slate-900/75 backdrop-blur-md hover:bg-slate-800 border border-sky-400/35 font-semibold active:scale-95 transition"
                      >
                        {watchlist.some((m) => m.id === currentHero.id) ? '✓ Saved' : '+ Watchlist'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {heroPool.map((item, idx) => (
                      <button
                        key={item.id}
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2.5 rounded-full transition-all ${
                          idx === heroIndex
                            ? 'w-8 bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]'
                            : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Home Movie Rows */}
            <div className="px-4 md:px-10 space-y-10 mt-4">
              <MovieRow title="🚀 Space & Sci-Fi" movies={sciFiSpace} onSelect={openMovieModal} />
              <MovieRow title="🔥 Trending Across Earth" movies={trending} onSelect={openMovieModal} />
              <MovieRow title="🎬 Bollywood Hits" movies={bollywood} onSelect={openMovieModal} />
              <MovieRow title="⭐ Top Rated Classics" movies={topRated} onSelect={openMovieModal} />
            </div>
          </>
        )}
      </main>

      {/* Upgraded Movie Modal: Multi-Trailer Switcher + YouTube Fallback + OTT Streaming + Cast + Similar */}
      {selectedMovie && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto">
          <div className="bg-[#081022]/95 border border-sky-500/35 rounded-2xl max-w-3xl w-full overflow-hidden shadow-[0_0_60px_rgba(56,189,248,0.25)] my-auto">
            <div className="relative bg-black aspect-video flex items-center justify-center">
              {activeVideoKey ? (
                <iframe
                  key={activeVideoKey}
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${activeVideoKey}?autoplay=1&rel=0`}
                  title="Movie Trailer"
                  allow="autoplay; encrypted-media; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={`${IMG_BASE}${selectedMovie.backdrop_path || selectedMovie.poster_path}`}
                    alt={selectedMovie.title}
                    className="w-full h-full object-cover opacity-40"
                  />
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      `${selectedMovie.title} ${selectedMovie.release_date?.split('-')[0] || ''} official trailer`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg transition"
                  >
                    ▶ Search & Play Trailer on YouTube
                  </a>
                </div>
              )}

              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/80 text-white hover:bg-red-600 flex items-center justify-center font-bold border border-white/20 transition"
              >
                ✕
              </button>
            </div>

            <div className="p-5 md:p-6 max-h-[60vh] overflow-y-auto">
              {/* Video Clip / Trailer Selector Pills */}
              {movieVideos.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                      Available Trailers & Clips ({movieVideos.length})
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${activeVideoKey}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-red-400 hover:underline font-semibold"
                    >
                      Open in YouTube App ↗
                    </a>
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {movieVideos.slice(0, 6).map((vid) => (
                      <button
                        key={vid.id}
                        onClick={() => setActiveVideoKey(vid.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition ${
                          activeVideoKey === vid.key
                            ? 'bg-sky-400 text-slate-950 border-sky-300'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-sky-500/50'
                        }`}
                      >
                        ▶ {vid.type}: {vid.name.slice(0, 22)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl md:text-2xl font-extrabold text-sky-100">
                    {selectedMovie.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                    <span>{selectedMovie.release_date || 'N/A'}</span>
                    {movieDetails?.runtime > 0 && <span>• {movieDetails.runtime} min</span>}
                    {movieDetails?.genres?.map((g) => (
                      <span
                        key={g.id}
                        className="px-2 py-0.5 rounded bg-sky-950/90 border border-sky-500/25 text-sky-300"
                      >
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
                <RatingRing score={selectedMovie.vote_average} size={46} />
              </div>

              <p className="text-slate-300 text-sm mt-3.5 leading-relaxed">
                {selectedMovie.overview || 'No description available.'}
              </p>

              {/* Official OTT Streaming Providers */}
              {watchProviders.length > 0 && (
                <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-sky-500/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-2">
                    Official Full Movie Streaming On:
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {watchProviders.map((prov) => (
                      <div
                        key={prov.provider_id}
                        className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700"
                      >
                        <img
                          src={`https://image.tmdb.org/t/p/w45${prov.logo_path}`}
                          alt={prov.provider_name}
                          className="w-5 h-5 rounded"
                        />
                        <span className="text-xs font-semibold text-slate-200">
                          {prov.provider_name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => toggleWatchlist(selectedMovie)}
                  className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(56,189,248,0.4)] transition"
                >
                  {watchlist.some((m) => m.id === selectedMovie.id)
                    ? '✓ Remove from Watchlist'
                    : '+ Add to Watchlist'}
                </button>
              </div>

              {/* Cast */}
              {cast.length > 0 && (
                <div className="mt-6">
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
                          className="w-14 h-14 mx-auto rounded-full object-cover border border-sky-500/35"
                        />
                        <p className="text-[11px] font-semibold mt-1.5 truncate">{person.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{person.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Similar Movies */}
              {similarMovies.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2.5">
                    Similar Movies
                  </h4>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {similarMovies.map((sim) =>
                      sim.poster_path ? (
                        <div
                          key={sim.id}
                          onClick={() => openMovieModal(sim)}
                          className="min-w-[105px] max-w-[105px] cursor-pointer group"
                        >
                          <img
                            src={`${POSTER_BASE}${sim.poster_path}`}
                            alt={sim.title}
                            className="w-full aspect-[2/3] rounded-lg object-cover border border-slate-700 group-hover:border-sky-400 transition"
                          />
                          <p className="text-[11px] font-medium mt-1 truncate text-slate-200 group-hover:text-sky-300">
                            {sim.title}
                          </p>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}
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
      <h2 className="text-xl font-extrabold mb-4 text-sky-100 drop-shadow-[0_0_10px_rgba(56,189,248,0.28)]">
        {title}
      </h2>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {movies.map((movie) => (
          <div key={movie.id} className="min-w-[158px] md:min-w-[200px]">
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
      className="group cursor-pointer rounded-2xl overflow-hidden bg-slate-900/60 backdrop-blur-md border border-sky-500/20 hover:border-sky-400 hover:shadow-[0_0_28px_rgba(56,189,248,0.35)] transition-all duration-300 transform hover:-translate-y-1.5"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={`${POSTER_BASE}${movie.poster_path}`}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-center pb-4">
          <span className="px-3 py-1 rounded-full bg-sky-400 text-slate-950 text-xs font-extrabold shadow-lg">
            ▶ Watch
          </span>
        </div>
        <div className="absolute top-2 right-2">
          <RatingRing score={movie.vote_average} size={36} />
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-bold text-sm truncate text-slate-100 group-hover:text-sky-300 transition">
          {movie.title}
        </h3>
        <p className="text-xs text-sky-300/75 mt-0.5">
          {movie.release_date ? movie.release_date.split('-')[0] : ''}
        </p>
      </div>
    </div>
  );
}
