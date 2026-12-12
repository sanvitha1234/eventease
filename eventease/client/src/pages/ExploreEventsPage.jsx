import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Calendar,
  ArrowUpDown,
  X,
  MapPin,
  LayoutGrid,
  List,
  Radio,
  Globe2,
} from 'lucide-react';
import api from '../services/api';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  'All',
  'Music',
  'Entertainment',
  'Technology',
  'Cultural Events',
  'Sports',
  'Workshops',
  'Education',
  'Business',
];

const LIVE_TABS = ['All', 'Live Now', 'Fast Filling', 'Upcoming'];

export default function ExploreEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [language, setLanguage] = useState('All');
  const [liveStatus, setLiveStatus] = useState(searchParams.get('liveStatus') || 'All');
  const [dateFilter, setDateFilter] = useState(searchParams.get('dateFilter') || 'all');
  const [exactDate, setExactDate] = useState('');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date_asc');
  const [viewMode, setViewMode] = useState('grid');

  const [events, setEvents] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [availableLanguages, setAvailableLanguages] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'All') params.set('category', category);
      if (city && city !== 'All') params.set('city', city);
      if (language && language !== 'All') params.set('language', language);
      if (liveStatus && liveStatus !== 'All') params.set('liveStatus', liveStatus);
      if (exactDate) params.set('exactDate', exactDate);
      else if (dateFilter !== 'all') params.set('dateFilter', dateFilter);
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/events?${params.toString()}`);
      setEvents(data.events || []);
      if (data.cities) setAvailableCities(data.cities);
      if (data.languages) setAvailableLanguages(data.languages);
    } catch {
      showToast('Failed to load live shows', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, city, language, liveStatus, dateFilter, exactDate, sort, showToast]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    const loadWishlist = async () => {
      if (!isAuthenticated) return;
      try {
        const { data } = await api.get('/wishlist');
        setWishlistIds(new Set((data.wishlist || []).map((w) => w.event?._id).filter(Boolean)));
      } catch {
        // ignore
      }
    };
    loadWishlist();
  }, [isAuthenticated]);

  const handleToggleWishlist = async (eventId) => {
    if (!isAuthenticated) {
      showToast('Please log in to save shows to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post('/wishlist', { eventId });
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      showToast(data.message, 'success');
    } catch {
      showToast('Could not update wishlist', 'error');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCity('All');
    setLanguage('All');
    setLiveStatus('All');
    setDateFilter('all');
    setExactDate('');
    setSort('date_asc');
    setSearchParams({});
  };

  const hasActiveFilters =
    search ||
    category !== 'All' ||
    city !== 'All' ||
    language !== 'All' ||
    liveStatus !== 'All' ||
    dateFilter !== 'all' ||
    exactDate;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-7">
      {/* Header & Live Status Quick Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-xs font-bold text-rose-300">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            BookMyShow-Inspired Live Directory
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            Browse Live Shows &amp; Events
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl">
            Filter concerts, comedy tours, workshops, sports, and summits by city, live status, showtimes, and language.
          </p>
        </div>

        {/* Live Status Tabs + View Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-slate-950/80 border border-white/10">
            {LIVE_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setLiveStatus(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  liveStatus === tab
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center p-1 rounded-xl bg-slate-950/80 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid View"
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-white/15 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List View"
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-white/15 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* City Selector Rail */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-semibold text-slate-400 inline-flex items-center gap-1 shrink-0 mr-1">
          <MapPin className="w-3.5 h-3.5 text-cyan-400" /> City:
        </span>
        {['All', ...availableCities].map((c) => (
          <button
            key={c}
            onClick={() => setCity(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
              city === c
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            {c === 'All' ? 'All Cities' : c}
          </button>
        ))}
      </div>

      {/* Main Filters Toolbar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 focus-within:border-violet-500">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search show, artist, or venue..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          {/* Language Filter */}
          <div className="md:col-span-2 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10">
            <Globe2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none"
            >
              <option value="All" className="bg-slate-900">All Languages</option>
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang} className="bg-slate-900">
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Date Filter */}
          <div className="md:col-span-2 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10">
            <Calendar className="w-4 h-4 text-violet-400 shrink-0" />
            <select
              value={dateFilter}
              onChange={(e) => {
                setExactDate('');
                setDateFilter(e.target.value);
              }}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none"
            >
              <option value="all" className="bg-slate-900">Any Date</option>
              <option value="today" className="bg-slate-900">Today</option>
              <option value="week" className="bg-slate-900">This Week</option>
              <option value="month" className="bg-slate-900">This Month</option>
              <option value="upcoming" className="bg-slate-900">All Upcoming</option>
            </select>
          </div>

          {/* Exact Date Picker */}
          <div className="md:col-span-2 flex items-center px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10">
            <input
              type="date"
              value={exactDate}
              onChange={(e) => setExactDate(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
              title="Filter by exact date"
            />
          </div>

          {/* Sort */}
          <div className="md:col-span-2 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10">
            <ArrowUpDown className="w-4 h-4 text-pink-400 shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none"
            >
              <option value="date_asc" className="bg-slate-900">Soonest First</option>
              <option value="popular" className="bg-slate-900">Most Popular</option>
              <option value="rating" className="bg-slate-900">Top Rated</option>
              <option value="price_asc" className="bg-slate-900">Price: Low to High</option>
              <option value="price_desc" className="bg-slate-900">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/30'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/20 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          Showing <strong className="text-white">{events.length}</strong> live show{events.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Events Grid / List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="glass-card rounded-2xl h-96 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <p className="font-display font-bold text-xl text-white">No live shows match these filters</p>
          <p className="text-sm text-slate-400">Try selecting another city, category, or resetting filters.</p>
          <button
            onClick={resetFilters}
            className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white mt-2"
          >
            Show All Live Shows
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-5">
          {events.map((ev) => (
            <EventCard
              key={ev._id}
              event={ev}
              viewMode="list"
              isWishlisted={wishlistIds.has(ev._id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <EventCard
              key={ev._id}
              event={ev}
              viewMode="grid"
              isWishlisted={wishlistIds.has(ev._id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
