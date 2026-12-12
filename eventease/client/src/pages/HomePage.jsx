import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  Cpu,
  Music,
  Trophy,
  Wrench,
  GraduationCap,
  Palette,
  Briefcase,
  Film,
  ArrowRight,
  Zap,
  ShieldCheck,
  QrCode,
  Ticket,
  Star,
  Tag,
  Calendar,
  MapPin,
  Radio,
  Flame,
  Clock,
} from 'lucide-react';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CATEGORY_CARDS = [
  { name: 'Music', icon: Music, gradient: 'from-pink-600/35 to-violet-600/30', border: 'border-pink-500/35' },
  { name: 'Entertainment', icon: Film, gradient: 'from-indigo-600/35 to-violet-600/30', border: 'border-indigo-500/35' },
  { name: 'Technology', icon: Cpu, gradient: 'from-violet-600/35 to-blue-600/30', border: 'border-violet-500/35' },
  { name: 'Cultural Events', icon: Palette, gradient: 'from-fuchsia-600/35 to-purple-600/30', border: 'border-fuchsia-500/35' },
  { name: 'Sports', icon: Trophy, gradient: 'from-emerald-600/35 to-cyan-600/30', border: 'border-emerald-500/35' },
  { name: 'Workshops', icon: Wrench, gradient: 'from-amber-600/35 to-orange-600/30', border: 'border-amber-500/35' },
  { name: 'Education', icon: GraduationCap, gradient: 'from-blue-600/35 to-indigo-600/30', border: 'border-blue-500/35' },
  { name: 'Business', icon: Briefcase, gradient: 'from-cyan-600/35 to-blue-600/30', border: 'border-cyan-500/35' },
];

const QUICK_CITIES = ['Bengaluru', 'Mumbai', 'Delhi-NCR', 'Hyderabad', 'Pune', 'Chennai'];

const TESTIMONIALS = [
  {
    name: 'Ananya Krishnan',
    role: 'Concert & Summit Goer',
    quote: 'Seeing live showtimes, artist lineups, and getting a printable concert-style QR pass in seconds feels next level!',
    rating: 5,
  },
  {
    name: 'Rohan Deshpande',
    role: 'Stand-up Comedy Fan',
    quote: 'Booked Kisi Ko Batana Mat arena passes in under 45 seconds. The city filter and live seat counter are super clean.',
    rating: 5,
  },
  {
    name: 'Sneha Patel',
    role: 'Workshop Organizer',
    quote: 'Admin live-status controls and instant ticket check-in verification make managing multi-batch workshops effortless.',
    rating: 5,
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState([]);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const { data } = await api.get('/events?limit=24&sort=date_asc');
        setEvents(data.events || []);

        if (isAuthenticated) {
          const wishRes = await api.get('/wishlist');
          setWishlistIds(new Set((wishRes.data.wishlist || []).map((w) => w.event?._id).filter(Boolean)));
        }
      } catch (err) {
        console.error('Failed to load home events:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, [isAuthenticated]);

  const featuredEvents = events.filter((e) => e.isFeatured);
  const spotlightList = (featuredEvents.length ? featuredEvents : events).slice(0, 4);
  const activeSpotlight = spotlightList[spotlightIdx] || spotlightList[0];

  useEffect(() => {
    if (spotlightList.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % spotlightList.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [spotlightList.length]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/events${searchQuery.trim() ? `?search=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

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

  const liveOrFastEvents = events
    .filter((e) => e.liveStatus === 'Live Now' || e.liveStatus === 'Fast Filling')
    .slice(0, 3);
  const trendingEvents = events.filter((e) => e.isTrending).slice(0, 3);
  const upcomingEvents = events.slice(0, 6);
  const offerEvents = events.filter((e) => e.offerTag).slice(0, 3);

  return (
    <div className="space-y-20 pb-24">
      {/* ASYMMETRIC SPOTLIGHT HERO */}
      <section className="relative pt-10 pb-12 sm:pt-14 sm:pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-xs font-bold text-violet-200 tracking-wide">
                <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                LIVE CONCERTS &bull; STAND-UP TOURS &bull; SUMMITS
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-[1.06]">
                Discover Experiences.{' '}
                <span className="gradient-text block mt-1">Create Memories.</span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                Explore BookMyShow-inspired live tours, stadium concerts, comedy specials, workshops, and tech summits with live showtimes and instant QR PDF passes.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2 max-w-xl border border-violet-500/30 shadow-2xl shadow-violet-950/60"
              >
                <div className="flex-1 flex items-center gap-3 px-4 py-2.5">
                  <Search className="w-5 h-5 text-cyan-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search artists, shows, venues, or cities..."
                    className="w-full bg-transparent text-white placeholder-slate-400 text-sm focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 shrink-0"
                >
                  Find Shows
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* City Quick-Filter Chips */}
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
                  Jump to Live City Shows
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_CITIES.map((city) => (
                    <Link
                      key={city}
                      to={`/events?city=${encodeURIComponent(city)}`}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-violet-600/30 border border-white/10 hover:border-violet-400/40 text-slate-200 hover:text-white inline-flex items-center gap-1.5 transition-all"
                    >
                      <MapPin className="w-3 h-3 text-cyan-400" />
                      {city}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right Column: Interactive Live Stage Spotlight Deck */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              {activeSpotlight ? (
                <div className="glass-card rounded-3xl overflow-hidden border border-cyan-400/30 shadow-2xl shadow-blue-950/60">
                  <div className="relative h-64 sm:h-72 overflow-hidden">
                    <img
                      src={resolveImageUrl(activeSpotlight.image)}
                      alt={activeSpotlight.title}
                      className="w-full h-full object-cover transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040714] via-[#040714]/40 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/90 text-white inline-flex items-center gap-1.5 shadow-lg">
                        <Sparkles className="w-3.5 h-3.5" />
                        {activeSpotlight.liveStatus || 'Spotlight'}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/15 text-xs font-bold text-amber-300 inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {activeSpotlight.averageRating || '4.9'}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-5 right-5 space-y-1">
                      <p className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">
                        {activeSpotlight.city} &bull; {activeSpotlight.category}
                      </p>
                      <h2 className="font-display font-bold text-xl sm:text-2xl text-white line-clamp-2">
                        {activeSpotlight.title}
                      </h2>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-violet-400" />
                        {formatDate(activeSpotlight.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-cyan-400" />
                        {activeSpotlight.time}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">Passes from</p>
                        <p className="font-display font-extrabold text-2xl gradient-text">
                          {formatCurrency(activeSpotlight.minPrice)}
                        </p>
                      </div>
                      <Link
                        to={`/events/${activeSpotlight._id}`}
                        className="btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5"
                      >
                        Book Live Pass
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>

                    {/* Spotlight Dots */}
                    {spotlightList.length > 1 && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        {spotlightList.map((item, idx) => (
                          <button
                            key={item._id}
                            onClick={() => setSpotlightIdx(idx)}
                            aria-label={`Spotlight ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all ${
                              idx === spotlightIdx ? 'w-7 bg-cyan-400' : 'w-2 bg-white/20 hover:bg-white/40'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="glass-card rounded-3xl h-96 animate-pulse" />
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* LIVE TICKER STRIP */}
      {events.length > 0 && (
        <div className="border-y border-white/10 bg-[#080d22]/90 py-3 overflow-hidden">
          <div className="animate-marquee gap-8 items-center">
            {[...events, ...events].map((ev, i) => (
              <Link
                key={`${ev._id}-${i}`}
                to={`/events/${ev._id}`}
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm whitespace-nowrap text-slate-200 hover:text-cyan-300 transition-colors"
              >
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    ev.liveStatus === 'Live Now'
                      ? 'bg-rose-500 text-white'
                      : ev.liveStatus === 'Fast Filling'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-violet-600/60 text-white'
                  }`}
                >
                  {ev.liveStatus || 'Live'}
                </span>
                <span className="font-semibold">{ev.title}</span>
                <span className="text-slate-500 font-mono">({ev.city})</span>
                <span className="text-violet-500">&bull;</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* LIVE NOW & FAST FILLING SHOWS */}
      {liveOrFastEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-rose-400 mb-1 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> Live Stage Pulse
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Live Now &amp; Fast Filling Shows
              </h2>
            </div>
            <Link to="/events?liveStatus=Fast%20Filling" className="text-sm font-medium text-cyan-300 hover:text-white inline-flex items-center gap-1">
              All Live Shows <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveOrFastEvents.map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                isWishlisted={wishlistIds.has(ev._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* EXPLORE BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-1">Curated Verticals</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Explore Events by Category</h2>
          </div>
          <Link to="/events" className="text-sm font-medium text-violet-300 hover:text-white inline-flex items-center gap-1">
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className={`glass-card glass-card-hover rounded-2xl p-4 flex flex-col items-center text-center gap-3 bg-gradient-to-br ${cat.gradient} border ${cat.border}`}
              >
                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-white leading-tight">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-1">Editor&apos;s Pick</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Featured Shows</h2>
          </div>
          <Link to="/events?sort=popular" className="text-sm font-medium text-violet-300 hover:text-white inline-flex items-center gap-1">
            Explore More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featuredEvents.length ? featuredEvents : upcomingEvents).slice(0, 3).map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                isWishlisted={wishlistIds.has(ev._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* SPECIAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-violet-950/80 via-blue-950/70 to-cyan-950/60 border border-violet-500/30 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold mb-3">
                <Tag className="w-3.5 h-3.5" />
                Special Offers &amp; Early Bird Perks
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Lock In Deals Before Passes Sell Out
              </h2>
            </div>
            <Link
              to="/events"
              className="btn-primary px-5 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 self-start lg:self-auto"
            >
              Browse All Deals
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(offerEvents.length ? offerEvents : upcomingEvents.slice(0, 3)).map((ev) => (
              <Link
                key={ev._id}
                to={`/events/${ev._id}`}
                className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-xs font-extrabold">
                    {ev.offerTag || 'Special Rate'}
                  </span>
                  <h3 className="font-display font-bold text-lg text-white">{ev.title}</h3>
                  <p className="text-xs text-slate-400">{ev.venue} &bull; {ev.city || ev.location}</p>
                </div>
                <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
                  <span className="text-cyan-300 font-semibold">{ev.availableSeats} seats left</span>
                  <span className="text-white font-bold inline-flex items-center gap-1">
                    Book Now <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING EVENTS */}
      {trendingEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-pink-400 mb-1">Most Popular</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Trending Nationwide</h2>
            </div>
            <Link to="/events?sort=popular" className="text-sm font-medium text-violet-300 hover:text-white inline-flex items-center gap-1">
              See All Trending <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingEvents.map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                isWishlisted={wishlistIds.has(ev._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* HOW EVENTEASE WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-2">Fast &amp; Verified</p>
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">How EventEase Works</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Pick Your City & Show', desc: 'Browse live concerts, comedy tours, and summits with real-time showtimes.', icon: Search },
            { step: '02', title: 'Choose Tier & Slot', desc: 'Select your preferred stage showtime, seating tier, and number of passes.', icon: Zap },
            { step: '03', title: 'UPI Demo / Razorpay', desc: 'Verify checkout securely with transparent server-side validation.', icon: ShieldCheck },
            { step: '04', title: 'Instant QR PDF Pass', desc: 'Download your concert-style PDF pass and scan it at the venue gate.', icon: QrCode },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <span className="font-display font-extrabold text-5xl text-white/5 absolute top-3 right-4">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 border border-violet-400/30 flex items-center justify-center text-cyan-300 mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">Audience Reviews</p>
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">Loved by Event-Goers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed italic">&ldquo;{t.quote}&rdquo;</p>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
                <Ticket className="w-4 h-4 text-violet-400" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
