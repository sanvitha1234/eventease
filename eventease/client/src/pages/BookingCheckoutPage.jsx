import { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Ticket,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Minus,
  Plus,
} from 'lucide-react';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function BookingCheckoutPage() {
  const { eventId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [event, setEvent] = useState(location.state?.event || null);
  const [ticketCategory, setTicketCategory] = useState(location.state?.ticketCategory || '');
  const [showtime, setShowtime] = useState(location.state?.showtime || '');
  const [quantity, setQuantity] = useState(location.state?.quantity || 1);
  const [loading, setLoading] = useState(!location.state?.event);
  const [submitting, setSubmitting] = useState(false);

  // Unique idempotency key per checkout session to prevent duplicate booking creation
  const idempotencyKey = useMemo(() => {
    return `chk_${eventId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }, [eventId]);

  useEffect(() => {
    if (event) {
      if (!ticketCategory && event.ticketCategories?.length) {
        const first = event.ticketCategories.find((c) => c.availableSeats > 0) || event.ticketCategories[0];
        setTicketCategory(first.name);
      }
      if (!showtime) {
        setShowtime(
          event.showtimes?.[0] ? `${event.showtimes[0].label} • ${event.showtimes[0].stage}` : event.time
        );
      }
      return;
    }

    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${eventId}`);
        setEvent(data.event);
        const first =
          data.event.ticketCategories.find((c) => c.availableSeats > 0) ||
          data.event.ticketCategories[0];
        if (first) setTicketCategory(first.name);
        if (data.event.showtimes?.[0]) {
          setShowtime(`${data.event.showtimes[0].label} • ${data.event.showtimes[0].stage}`);
        } else {
          setShowtime(data.event.time);
        }
      } catch {
        showToast('Unable to load event details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [event, eventId, ticketCategory, showtime, showToast]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="glass-card rounded-3xl h-96 animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">Event Not Found</h2>
        <Link to="/events" className="btn-primary px-5 py-2.5 rounded-xl text-sm text-white inline-block">
          Browse Events
        </Link>
      </div>
    );
  }

  const activeTier =
    event.ticketCategories.find((c) => c.name === ticketCategory) || event.ticketCategories[0];
  const maxSeats = Math.min(10, activeTier?.availableSeats || 0);
  const totalAmount = (activeTier?.price || 0) * quantity;

  const handleContinueToPayment = async () => {
    if (!activeTier || activeTier.availableSeats < quantity) {
      showToast('Selected seats are no longer available', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        eventId: event._id,
        ticketCategory: activeTier.name,
        showtime,
        quantity,
        idempotencyKey,
      });
      navigate(`/booking/${data.booking._id}/payment`, {
        state: { booking: data.booking },
      });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create booking summary', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Multi-step Progress */}
      <div className="grid grid-cols-4 gap-2 text-xs sm:text-sm">
        {[
          { num: 1, label: 'Select Tickets', active: true },
          { num: 2, label: 'Booking Summary', active: true },
          { num: 3, label: 'UPI Payment', active: false },
          { num: 4, label: 'Digital Ticket', active: false },
        ].map((step) => (
          <div
            key={step.num}
            className={`p-3 rounded-xl border text-center font-semibold ${
              step.active
                ? 'bg-violet-600/25 border-violet-500/50 text-white'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span className="hidden sm:inline">{step.num}. </span>
            {step.label}
          </div>
        ))}
      </div>

      <Link
        to={`/events/${event._id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Event Details
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Step 1: Adjust Selection */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-4">
            <img
              src={resolveImageUrl(event.image)}
              alt={event.title}
              className="w-24 h-20 rounded-xl object-cover shrink-0 border border-white/10"
            />
            <div>
              <span className="text-xs font-semibold text-cyan-300">{event.category}</span>
              <h1 className="font-display font-bold text-xl text-white">{event.title}</h1>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                <Calendar className="w-3.5 h-3.5" /> {formatDate(event.date)} &bull; {event.time}
              </p>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5" /> {event.venue}, {event.location}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <h2 className="font-display font-bold text-base text-white">1. Ticket Category</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {event.ticketCategories.map((cat) => {
                const selected = cat.name === activeTier?.name;
                const soldOut = cat.availableSeats <= 0;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setTicketCategory(cat.name);
                      setQuantity(1);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      soldOut
                        ? 'opacity-45 cursor-not-allowed border-white/5 bg-slate-900/40'
                        : selected
                        ? 'bg-violet-600/20 border-violet-500 text-white'
                        : 'bg-slate-950/60 border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <p className="font-semibold text-sm">{cat.name}</p>
                    <p className="font-display font-bold text-base text-cyan-300 mt-1">
                      {formatCurrency(cat.price)}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {soldOut ? 'Sold out' : `${cat.availableSeats} seats available`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div>
              <h2 className="font-display font-bold text-base text-white">Quantity</h2>
              <p className="text-xs text-slate-400">Up to {maxSeats} tickets</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-display font-bold text-lg text-white">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxSeats, q + 1))}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Step 2: Booking Summary */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5 border border-violet-500/25 h-fit">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-cyan-400" />
            2. Booking Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Event Name</span>
              <span className="text-white font-medium text-right">{event.title}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Event Date</span>
              <span className="text-white text-right">{formatDate(event.date)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Venue</span>
              <span className="text-white text-right">{event.venue}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Showtime</span>
              <span className="text-cyan-300 font-mono text-right">{showtime || event.time}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Ticket Category</span>
              <span className="text-cyan-300 font-semibold">{activeTier?.name}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Ticket Quantity</span>
              <span className="text-white font-semibold">{quantity}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Price per Ticket</span>
              <span className="text-white">{formatCurrency(activeTier?.price || 0)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <span className="font-display font-bold text-base text-white">Total Amount</span>
            <span className="font-display font-extrabold text-2xl gradient-text">
              {formatCurrency(totalAmount)}
            </span>
          </div>

          <button
            type="button"
            disabled={submitting || maxSeats < 1}
            onClick={handleContinueToPayment}
            className="btn-primary w-full py-3.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
          >
            {submitting ? 'Preparing Payment...' : 'Continue to Payment'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Server-verified pricing &amp; seat reservation
          </p>
        </div>
      </div>
    </div>
  );
}
