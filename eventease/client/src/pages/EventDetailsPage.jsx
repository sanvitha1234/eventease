import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  UserCheck,
  Ticket,
  Minus,
  Plus,
  Heart,
  ArrowLeft,
  ShieldCheck,
  Tag,
  Building2,
  Mail,
  Star,
  Globe2,
  Users,
  Sparkles,
  CheckCircle2,
  Radio,
  Send,
} from 'lucide-react';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedShowtime, setSelectedShowtime] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/events/${id}`);
        const ev = data.event;
        setEvent(ev);

        const firstAvailable =
          ev.ticketCategories.find((c) => c.availableSeats > 0) || ev.ticketCategories[0];
        if (firstAvailable) setSelectedCategory(firstAvailable.name);

        if (ev.showtimes?.length) {
          setSelectedShowtime(`${ev.showtimes[0].label} • ${ev.showtimes[0].stage}`);
        } else {
          setSelectedShowtime(ev.time);
        }

        if (isAuthenticated) {
          const wishRes = await api.get('/wishlist');
          const found = (wishRes.data.wishlist || []).some((w) => w.event?._id === id);
          setIsWishlisted(found);
        }
      } catch {
        showToast('Event not found', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, isAuthenticated, showToast]);

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to save shows to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post('/wishlist', { eventId: event._id });
      setIsWishlisted(data.saved);
      showToast(data.message, 'success');
    } catch {
      showToast('Could not update wishlist', 'error');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to post a review', 'info');
      navigate('/login');
      return;
    }
    if (!comment.trim()) {
      showToast('Please write a review comment', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/events/${event._id}/reviews`, { rating, comment });
      setEvent(data.event);
      setComment('');
      showToast('Thank you! Your review has been posted.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="glass-card rounded-3xl h-[460px] animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">Show Not Found</h2>
        <Link to="/events" className="btn-primary px-6 py-3 rounded-xl inline-block text-sm font-semibold text-white">
          Back to Browse Shows
        </Link>
      </div>
    );
  }

  const activeTier =
    event.ticketCategories.find((c) => c.name === selectedCategory) || event.ticketCategories[0];
  const maxSelectable = Math.min(10, activeTier?.availableSeats || 0);
  const totalAmount = (activeTier?.price || 0) * quantity;

  const handleBookNow = () => {
    if (!isAuthenticated) {
      showToast('Please log in to book passes', 'info');
      navigate('/login', { state: { from: { pathname: `/events/${event._id}` } } });
      return;
    }
    if (isAdmin) {
      showToast('Admin accounts manage shows; please log in as a standard user to book passes.', 'info');
      return;
    }
    navigate(`/book/${event._id}`, {
      state: {
        event,
        ticketCategory: activeTier.name,
        showtime: selectedShowtime,
        quantity,
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Live Shows
      </Link>

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/15 h-80 sm:h-96 lg:h-[460px] shadow-2xl">
        <img
          src={resolveImageUrl(event.image)}
          alt={event.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040714] via-[#040714]/55 to-transparent" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/90 text-white inline-flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {event.liveStatus || 'Live Show'}
            </span>
            {event.sourceTag && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-950/75 backdrop-blur-md text-cyan-300 border border-cyan-400/30">
                {event.sourceTag}
              </span>
            )}
          </div>

          <button
            onClick={handleToggleWishlist}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl backdrop-blur-md border text-sm font-semibold transition-all ${
              isWishlisted
                ? 'bg-rose-500 text-white border-rose-300'
                : 'bg-slate-950/70 text-slate-100 border-white/15 hover:bg-rose-500/80'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            {isWishlisted ? 'Saved' : 'Save'}
          </button>
        </div>

        <div className="absolute bottom-6 left-6 right-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white">
              {event.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-white inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
              {event.averageRating || '4.8'} ({event.reviewCount || 0} reviews)
            </span>
            {event.offerTag && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950">
                <Tag className="w-3.5 h-3.5" />
                {event.offerTag}
              </span>
            )}
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white">
            {event.title}
          </h1>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Telemetry Strip */}
          <div className="glass-card rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-slate-400">Date</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{formatDate(event.date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-slate-400">Duration</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{event.duration || '2h 30m'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Globe2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-slate-400">Language</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{event.language || 'English'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-slate-400">Age Limit</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{event.ageLimit || 'All Ages'}</p>
              </div>
            </div>
          </div>

          {/* Venue Bar */}
          <div className="glass-card rounded-2xl p-5 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Live Venue &amp; City</p>
              <p className="font-display font-bold text-base text-white">{event.venue}</p>
              <p className="text-sm text-cyan-300">{event.location}</p>
            </div>
          </div>

          {/* Description */}
          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-white">About This Show</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Artists / Lineup */}
          {event.artists?.length > 0 && (
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                Featured Artists &amp; Lineup
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {event.artists.map((artist, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-white/10 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center font-bold text-white text-sm shrink-0">
                      {artist.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{artist.name}</p>
                      <p className="text-xs text-cyan-300">{artist.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Show Highlights */}
          {event.highlights?.length > 0 && (
            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="font-display font-bold text-xl text-white">Live Show Highlights</h2>
              <ul className="space-y-2">
                {event.highlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Organizer Card */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Organizer Details</h2>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">{event.organizer?.name || 'EventEase Partner'}</p>
                <p className="text-xs text-cyan-300 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  {event.organizer?.organization || 'EventEase Official'}
                </p>
                {event.organizer?.email && (
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    {event.organizer.email}
                  </p>
                )}
                {event.organizer?.bio && (
                  <p className="text-sm text-slate-400 pt-1">{event.organizer.bio}</p>
                )}
              </div>
            </div>
          </div>

          {/* Audience Reviews & Ratings */}
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-white">Audience Reviews</h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {event.averageRating || '4.8'} / 5.0
              </span>
            </div>

            <form onSubmit={handleSubmitReview} className="p-4 rounded-xl bg-slate-950/65 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Rate this show:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-1 ${star <= rating ? 'text-amber-400' : 'text-slate-600'}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your hype or experience..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Post
                </button>
              </div>
            </form>

            {event.reviews?.length > 0 ? (
              <div className="space-y-3">
                {event.reviews.map((rev, idx) => (
                  <div key={rev._id || idx} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white text-xs">{rev.userName}</span>
                      <span className="inline-flex items-center gap-1 text-amber-300 text-xs font-bold">
                        <Star className="w-3 h-3 fill-current" /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Be the first attendee to review this show!</p>
            )}
          </div>
        </div>

        {/* Right Booking Box */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-2xl p-6 space-y-6 sticky top-24 border border-violet-500/30">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Ticket className="w-5 h-5 text-violet-400" />
                Select Showtime &amp; Passes
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                {event.availableSeats} total left
              </span>
            </div>

            {/* Live Showtime Slots */}
            {event.showtimes?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  1. Choose Showtime Slot
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {event.showtimes.map((st, idx) => {
                    const value = `${st.label} • ${st.stage}`;
                    const active = selectedShowtime === value;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedShowtime(value)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-400 text-white'
                            : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-cyan-300">{st.label}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-200">
                            {st.availability}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 truncate">{st.stage}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ticket Categories */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                2. Choose Ticket Tier
              </p>
              {event.ticketCategories.map((cat) => {
                const isSelected = cat.name === activeTier?.name;
                const soldOut = cat.availableSeats <= 0;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setQuantity(1);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      soldOut
                        ? 'opacity-50 cursor-not-allowed bg-slate-900/40 border-white/5'
                        : isSelected
                        ? 'bg-violet-600/20 border-violet-500 shadow-lg shadow-violet-600/15'
                        : 'bg-slate-950/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white text-sm sm:text-base">{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs text-slate-400 mt-0.5">{cat.description}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-lg text-white">
                          {cat.price === 0 ? 'Free' : formatCurrency(cat.price)}
                        </p>
                        <p className={`text-xs ${soldOut ? 'text-rose-400' : 'text-cyan-300'}`}>
                          {soldOut ? 'Sold out' : `${cat.availableSeats} seats left`}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quantity Selector */}
            {activeTier && activeTier.availableSeats > 0 && (
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/60 border border-white/10">
                <div>
                  <p className="text-sm font-semibold text-white">Number of Passes</p>
                  <p className="text-xs text-slate-400">Max {maxSelectable} per booking</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-display font-bold text-lg text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Total Calculation */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>
                  {quantity} &times; {activeTier?.name} ({formatCurrency(activeTier?.price || 0)})
                </span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Showtime</span>
                <span className="text-cyan-300 font-mono">{selectedShowtime}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="font-display font-bold text-base text-white">Total Payable</span>
                <span className="font-display font-extrabold text-2xl gradient-text">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!activeTier || activeTier.availableSeats <= 0 || event.status === 'cancelled'}
              onClick={handleBookNow}
              className="btn-primary w-full py-3.5 rounded-xl font-display font-bold text-base text-white flex items-center justify-center gap-2"
            >
              <Ticket className="w-5 h-5" />
              {activeTier?.availableSeats > 0 ? 'Book Now' : 'Sold Out'}
            </button>

            <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Instant QR digital pass upon verified payment
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
