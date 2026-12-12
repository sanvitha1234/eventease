import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Heart,
  ArrowUpRight,
  Tag,
  Star,
  Globe2,
  Flame,
} from 'lucide-react';
import { formatCurrency, formatDate, resolveImageUrl } from '../services/api';

const LIVE_BADGE_MAP = {
  'Live Now': 'bg-rose-500/90 text-white border-rose-300/40',
  'Fast Filling': 'bg-amber-500/90 text-slate-950 border-amber-300/40',
  Housefull: 'bg-slate-700/90 text-slate-200 border-slate-500/40',
  Upcoming: 'bg-cyan-500/85 text-slate-950 border-cyan-300/40',
  Ended: 'bg-slate-800 text-slate-400 border-white/10',
};

export default function EventCard({ event, isWishlisted = false, onToggleWishlist, viewMode = 'grid' }) {
  const soldOut = event.availableSeats <= 0 || event.liveStatus === 'Housefull';
  const fillPercent = event.totalSeats
    ? Math.min(100, Math.round(((event.totalSeats - event.availableSeats) / event.totalSeats) * 100))
    : 0;
  const liveBadgeClass = LIVE_BADGE_MAP[event.liveStatus] || LIVE_BADGE_MAP.Upcoming;

  if (viewMode === 'list') {
    return (
      <div className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col md:flex-row group">
        <div className="relative md:w-72 h-52 md:h-auto shrink-0 overflow-hidden bg-slate-900">
          <img
            src={resolveImageUrl(event.image)}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040714] via-transparent to-transparent" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 ${liveBadgeClass}`}>
              {event.liveStatus === 'Live Now' && <span className="w-2 h-2 rounded-full bg-white animate-ping" />}
              {event.liveStatus || 'Upcoming'}
            </span>
          </div>
          {onToggleWishlist && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onToggleWishlist(event._id);
              }}
              aria-label="Toggle wishlist"
              className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-all ${
                isWishlisted
                  ? 'bg-rose-500 border-rose-300 text-white'
                  : 'bg-slate-950/65 border-white/15 text-slate-200 hover:bg-rose-500/80'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-md bg-violet-600/30 border border-violet-400/30 text-violet-200 font-semibold">
                {event.category}
              </span>
              {event.language && (
                <span className="px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 inline-flex items-center gap-1">
                  <Globe2 className="w-3 h-3 text-cyan-400" />
                  {event.language}
                </span>
              )}
              {event.ageLimit && (
                <span className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300">{event.ageLimit}</span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-amber-300 font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {event.averageRating || '4.8'}
              </span>
            </div>

            <h3 className="font-display font-bold text-xl text-white group-hover:text-cyan-300 transition-colors">
              {event.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-400 line-clamp-2">{event.description}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-violet-400" />
                {formatDate(event.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                {event.venue}, {event.city || event.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                {event.duration || '2h 30m'}
              </span>
            </div>

            {/* Live Showtime Slots */}
            {event.showtimes?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Showtimes:</span>
                {event.showtimes.slice(0, 3).map((st, idx) => (
                  <Link
                    key={idx}
                    to={`/events/${event._id}`}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-mono font-bold text-emerald-300 transition-colors"
                  >
                    {st.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">From</p>
                <p className="font-display font-extrabold text-xl text-white">
                  {event.minPrice === 0 ? 'Free' : formatCurrency(event.minPrice)}
                </p>
              </div>
              <div className="text-xs">
                <p className={soldOut ? 'text-rose-400 font-semibold' : 'text-cyan-300 font-semibold'}>
                  {soldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
                </p>
                <div className="w-24 h-1.5 rounded-full bg-white/10 mt-1 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              to={`/events/${event._id}`}
              className="btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5"
            >
              View Show Details
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col h-full group relative">
      {/* Image Banner */}
      <div className="relative h-52 overflow-hidden bg-slate-900">
        <img
          src={resolveImageUrl(event.image)}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040714] via-[#040714]/25 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 backdrop-blur-md ${liveBadgeClass}`}>
              {event.liveStatus === 'Live Now' && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
              {event.liveStatus === 'Fast Filling' && <Flame className="w-3 h-3" />}
              {event.liveStatus || 'Upcoming'}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/70 backdrop-blur-md text-slate-100 border border-white/15">
              {event.category}
            </span>
          </div>

          {onToggleWishlist && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleWishlist(event._id);
              }}
              aria-label="Toggle wishlist"
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                isWishlisted
                  ? 'bg-rose-500 border-rose-300 text-white'
                  : 'bg-slate-950/65 border-white/15 text-slate-200 hover:bg-rose-500/80 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Bottom Overlay: Rating & Offer */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          {event.offerTag ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold shadow-lg">
              <Tag className="w-3 h-3" />
              {event.offerTag}
            </span>
          ) : (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-950/75 text-cyan-300 border border-white/10">
              {event.city || event.location}
            </span>
          )}

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-bold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-current" />
            {event.averageRating || '4.8'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-2">
          <span className="font-medium text-cyan-300">{event.language || 'English'}</span>
          <span>&bull;</span>
          <span>{event.duration || '2 hrs 30 mins'}</span>
          <span>&bull;</span>
          <span>{event.ageLimit || 'All Ages'}</span>
        </div>

        <h3 className="font-display font-bold text-lg text-white line-clamp-2 group-hover:text-cyan-300 transition-colors mb-3">
          {event.title}
        </h3>

        <div className="space-y-2 text-xs text-slate-300 mb-3 flex-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-violet-400 shrink-0" />
            <span>{formatDate(event.date)}</span>
            <span className="text-slate-600">&bull;</span>
            <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="truncate">{event.venue}, {event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className={soldOut ? 'text-rose-400 font-semibold' : 'text-emerald-300 font-medium'}>
              {soldOut ? 'Housefull / Sold Out' : `${event.availableSeats} seats left`}
            </span>
          </div>
        </div>

        {/* Showtime Pills */}
        {event.showtimes?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {event.showtimes.slice(0, 3).map((st, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 font-mono text-[10px] font-semibold text-cyan-200"
              >
                {st.label}
              </span>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Tickets from</p>
            <p className="text-lg font-display font-extrabold text-white">
              {event.minPrice === 0 ? 'Free' : formatCurrency(event.minPrice)}
            </p>
          </div>
          <Link
            to={`/events/${event._id}`}
            className="btn-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1"
          >
            View Details
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
