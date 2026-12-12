import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, LayoutDashboard, Compass } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import DigitalTicket from '../components/DigitalTicket';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/bookings/${bookingId}`);
        setBooking(data.booking);
      } catch {
        // handled below
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="glass-card rounded-3xl h-96 animate-pulse" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">Booking Record Not Found</h2>
        <Link to="/dashboard" className="btn-primary px-6 py-3 rounded-xl text-sm text-white inline-block">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Progress */}
      <div className="grid grid-cols-4 gap-2 text-xs sm:text-sm">
        {[
          { num: 1, label: 'Select Tickets' },
          { num: 2, label: 'Booking Summary' },
          { num: 3, label: 'UPI Payment' },
          { num: 4, label: 'Digital Ticket' },
        ].map((step) => (
          <div
            key={step.num}
            className="p-3 rounded-xl border text-center font-semibold bg-emerald-600/20 border-emerald-500/40 text-emerald-200"
          >
            <span className="hidden sm:inline">{step.num}. </span>
            {step.label}
          </div>
        ))}
      </div>

      {/* Confirmation Header */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Booking Confirmed
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              You&apos;re Going to {booking.event?.title}!
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Booking ID: <strong className="font-mono text-cyan-300">{booking.bookingId}</strong> &bull; Paid{' '}
              <strong>{formatCurrency(booking.totalAmount)}</strong> ({booking.paymentStatus?.toUpperCase()})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/dashboard"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
            My Bookings
          </Link>
          <Link
            to="/events"
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold text-slate-200 inline-flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-violet-400" />
            Explore More
          </Link>
        </div>
      </div>

      {/* Digital Concert Ticket + PDF Download */}
      <DigitalTicket booking={booking} />
    </div>
  );
}
