import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Heart,
  User as UserIcon,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Trash2,
  Eye,
  X,
  Lock,
  Save,
  CreditCard,
  XCircle,
  IndianRupee,
  QrCode,
  Sparkles,
  Search,
  MapPin,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DigitalTicket from '../components/DigitalTicket';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function UserDashboardPage() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [payments, setPayments] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [ticketModalBooking, setTicketModalBooking] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, bookRes, payRes, wishRes, notifRes, evRes] = await Promise.all([
        api.get('/users/dashboard'),
        api.get('/bookings/my'),
        api.get('/payments/my'),
        api.get('/wishlist'),
        api.get('/notifications'),
        api.get('/events?limit=3&sort=popular'),
      ]);
      setDashboard(dashRes.data);
      setBookings(bookRes.data.bookings || []);
      setPayments(payRes.data.payments || []);
      setWishlist(wishRes.data.wishlist || []);
      setNotifications(notifRes.data.notifications || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
      setRecommendedEvents(evRes.data.events || []);
    } catch {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
    }
  }, [user]);

  const handleCancelBooking = async (bookingId) => {
    try {
      await api.put(`/bookings/${bookingId}/cancel`, { reason: 'Cancelled by user' });
      showToast('Booking cancelled successfully', 'success');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel booking', 'error');
    }
  };

  const handleRemoveWishlist = async (eventId) => {
    try {
      await api.delete(`/wishlist/${eventId}`);
      setWishlist((prev) => prev.filter((item) => item.event?._id !== eventId));
      showToast('Removed from wishlist', 'info');
    } catch {
      showToast('Could not remove item', 'error');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', profileForm);
      updateLocalUser(data.user);
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Profile update failed', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Password change failed', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      showToast('All notifications marked as read', 'info');
    } catch {
      // ignore
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'My Bookings', icon: Ticket, count: bookings.length },
    { id: 'payments', label: 'Payment History', icon: CreditCard, count: payments.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlist.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadCount },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  const statusPill = (status) => {
    const map = {
      confirmed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      paid: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      pending: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      created: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      failed: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      cancelled: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      refunded: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    };
    return `px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
      map[status] || 'bg-white/10 text-slate-300 border-white/15'
    }`;
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingFilter === 'all' || b.bookingStatus === bookingFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookingId.toLowerCase().includes(q) ||
      b.event?.title?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const nextPass = dashboard?.nextUpcomingBooking;

  return (
    <DashboardLayout
      title="Attendee Hub"
      badge="My Passes & Activity"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="glass-card rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Welcome + Next Upcoming Pass Bento */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-violet-500/30 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                      Attendee Command Center
                    </p>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-1">
                      Welcome back, {user?.name}!
                    </h2>
                    <p className="text-sm text-slate-300 mt-2 max-w-lg">
                      Access your QR concert passes, track UPI demo/Razorpay transactions, manage your saved live shows, and stay updated with live show alerts.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to="/events"
                      className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                    >
                      Browse Live Shows
                    </Link>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white"
                    >
                      Open My Passes
                    </button>
                  </div>
                </div>

                {/* Next Upcoming Pass Spotlight */}
                <div className="lg:col-span-5 glass-card rounded-3xl p-6 border border-cyan-400/30 flex flex-col justify-between gap-4 bg-gradient-to-br from-violet-950/60 to-blue-950/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <QrCode className="w-4 h-4" /> Next Upcoming Pass
                    </span>
                    {nextPass && (
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        {nextPass.bookingId}
                      </span>
                    )}
                  </div>

                  {nextPass ? (
                    <>
                      <div>
                        <h3 className="font-display font-bold text-lg text-white line-clamp-1">
                          {nextPass.event?.title}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-violet-400" />
                          {formatDate(nextPass.event?.date)} &bull; {nextPass.showtime || nextPass.event?.time}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                          {nextPass.event?.venue}
                        </p>
                      </div>
                      <button
                        onClick={() => setTicketModalBooking(nextPass)}
                        className="btn-primary w-full py-2.5 rounded-xl text-xs font-bold text-white inline-flex items-center justify-center gap-2"
                      >
                        <QrCode className="w-4 h-4" />
                        Launch Digital QR Pass
                      </button>
                    </>
                  ) : (
                    <div className="py-4 text-center space-y-2">
                      <p className="text-sm text-slate-300">No upcoming passes booked yet.</p>
                      <Link to="/events" className="text-xs font-semibold text-cyan-300 hover:underline">
                        Discover tonight&apos;s live shows &rarr;
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* 5 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Bookings', value: dashboard?.stats?.totalBookings || 0, icon: Ticket, color: 'text-violet-400 bg-violet-500/15' },
                  { label: 'Upcoming Shows', value: dashboard?.stats?.upcomingEvents || 0, icon: Calendar, color: 'text-cyan-400 bg-cyan-500/15' },
                  { label: 'Completed', value: dashboard?.stats?.completedEvents || 0, icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/15' },
                  { label: 'Wishlist Saved', value: dashboard?.stats?.wishlistCount || 0, icon: Heart, color: 'text-pink-400 bg-pink-500/15' },
                  {
                    label: 'Total Spent',
                    value: formatCurrency(dashboard?.stats?.totalSpent || 0),
                    icon: IndianRupee,
                    color: 'text-amber-300 bg-amber-500/15',
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="glass-card rounded-2xl p-5 flex items-center gap-3.5">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400 truncate">{stat.label}</p>
                        <p className="font-display font-extrabold text-xl text-white truncate">{stat.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Booking Activity + Recommended For You */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-white">Recent Booking Activity</h3>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                    >
                      View All
                    </button>
                  </div>

                  {bookings.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">
                      No bookings yet. Explore live shows to book your first pass!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {bookings.slice(0, 4).map((b) => (
                        <div
                          key={b._id}
                          className="p-4 rounded-xl bg-slate-950/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-semibold text-white text-sm">{b.event?.title || 'Event'}</p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              <span className="font-mono text-cyan-300">{b.bookingId}</span> &bull;{' '}
                              {b.quantity}x {b.ticketCategory} &bull; {formatDate(b.event?.date)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={statusPill(b.bookingStatus)}>{b.bookingStatus}</span>
                            {b.bookingStatus === 'confirmed' && (
                              <button
                                onClick={() => setTicketModalBooking(b)}
                                className="px-3 py-1.5 rounded-lg bg-violet-600/30 hover:bg-violet-600/50 border border-violet-400/30 text-xs font-semibold text-white"
                              >
                                View Pass
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommended Shows */}
                <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    Trending Shows For You
                  </h3>
                  <div className="space-y-3">
                    {recommendedEvents.map((ev) => (
                      <Link
                        key={ev._id}
                        to={`/events/${ev._id}`}
                        className="p-3 rounded-xl bg-slate-950/60 hover:bg-white/5 border border-white/10 flex items-center gap-3 transition-colors"
                      >
                        <img
                          src={resolveImageUrl(ev.image)}
                          alt={ev.title}
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-white text-xs sm:text-sm truncate">{ev.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {ev.city || ev.location} &bull; {formatDate(ev.date)}
                          </p>
                          <p className="text-xs font-bold text-cyan-300 mt-0.5">From {formatCurrency(ev.minPrice)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-display font-bold text-xl text-white">My Bookings</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      placeholder="Search ID or show..."
                      className="bg-transparent text-xs text-white focus:outline-none w-36"
                    />
                  </div>
                  <select
                    value={bookingFilter}
                    onChange={(e) => setBookingFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center space-y-3">
                  <p className="font-display font-bold text-lg text-white">No matching bookings found</p>
                  <p className="text-sm text-slate-400">Your confirmed and pending show passes will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((b) => (
                    <div
                      key={b._id}
                      className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={resolveImageUrl(b.event?.image)}
                          alt={b.event?.title}
                          className="w-20 h-20 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-cyan-300">{b.bookingId}</span>
                            <span className={statusPill(b.bookingStatus)}>Booking: {b.bookingStatus}</span>
                            <span className={statusPill(b.paymentStatus)}>Payment: {b.paymentStatus}</span>
                            {b.checkedIn && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
                                CHECKED IN
                              </span>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-lg text-white">
                            {b.event?.title || 'Event Unavailable'}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {formatDate(b.event?.date)} &bull; {b.showtime || b.event?.time} &bull; {b.event?.venue}
                          </p>
                          <p className="text-xs text-slate-300">
                            {b.quantity} &times; {b.ticketCategory} &bull; Total:{' '}
                            <strong className="text-white">{formatCurrency(b.totalAmount)}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {b.bookingStatus === 'confirmed' && b.paymentStatus === 'paid' && (
                          <button
                            onClick={() => setTicketModalBooking(b)}
                            className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5"
                          >
                            <Eye className="w-4 h-4" />
                            View Ticket
                          </button>
                        )}

                        {b.bookingStatus === 'pending' && b.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => navigate(`/booking/${b._id}/payment`)}
                            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <CreditCard className="w-4 h-4" />
                            Complete Payment
                          </button>
                        )}

                        {b.bookingStatus !== 'cancelled' && b.bookingStatus !== 'refunded' && (
                          <button
                            onClick={() => handleCancelBooking(b._id)}
                            className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/25 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PAYMENT HISTORY */}
          {activeTab === 'payments' && (
            <div className="space-y-5">
              <h2 className="font-display font-bold text-xl text-white">Payment History &amp; Receipts</h2>
              {payments.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-400 text-sm">
                  No payment transactions found yet.
                </div>
              ) : (
                <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-3 pr-4">Payment ID</th>
                        <th className="py-3 pr-4">Booking &amp; Show</th>
                        <th className="py-3 pr-4">Method / UPI</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {payments.map((p) => (
                        <tr key={p._id} className="text-slate-200">
                          <td className="py-3.5 pr-4 font-mono text-cyan-300 font-semibold">{p.paymentId}</td>
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-white">{p.booking?.event?.title || 'Show'}</p>
                            <p className="text-[11px] font-mono text-slate-400">{p.booking?.bookingId}</p>
                          </td>
                          <td className="py-3.5 pr-4">
                            {p.upiApp || p.method} {p.isDemo ? '(Demo)' : ''}
                          </td>
                          <td className="py-3.5 pr-4 font-bold">{formatCurrency(p.amount)}</td>
                          <td className="py-3.5 pr-4 text-xs text-slate-400">
                            {new Date(p.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3.5">
                            <span className={statusPill(p.status)}>{p.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-5">
              <h2 className="font-display font-bold text-xl text-white">Saved Wishlist</h2>
              {wishlist.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center space-y-3">
                  <p className="font-display font-bold text-lg text-white">Your wishlist is empty</p>
                  <p className="text-sm text-slate-400">Tap the heart icon on any live show to save it here.</p>
                  <Link to="/events" className="btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold text-white inline-block">
                    Explore Shows
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlist.map(({ event }) => (
                    <div key={event._id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                      <img
                        src={resolveImageUrl(event.image)}
                        alt={event.title}
                        className="h-44 w-full object-cover"
                      />
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold text-cyan-300">
                            {event.category} &bull; {event.city || event.location}
                          </span>
                          <h3 className="font-display font-bold text-lg text-white mt-1">{event.title}</h3>
                          <p className="text-xs text-slate-400 mt-1">
                            {formatDate(event.date)} &bull; {event.venue}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                          <Link
                            to={`/events/${event._id}`}
                            className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold text-white"
                          >
                            Book Show
                          </Link>
                          <button
                            onClick={() => handleRemoveWishlist(event._id)}
                            className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-white">Notifications</h2>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-cyan-300"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-400 text-sm">
                  You have no notifications yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => !n.isRead && handleMarkRead(n._id)}
                      className={`glass-card rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                        !n.isRead ? 'border-violet-500/45 bg-violet-950/25' : 'opacity-80'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
                          <h3 className="font-semibold text-white text-sm">{n.title}</h3>
                          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-white/10 text-slate-300">
                            {n.type}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300">{n.message}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                          <Clock className="w-3 h-3" />
                          {new Date(n.createdAt).toLocaleString('en-IN')}
                        </p>
                      </div>
                      {!n.isRead && (
                        <span className="text-[11px] font-semibold text-cyan-400 shrink-0">
                          Mark Read
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: MY PROFILE */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleUpdateProfile} className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-cyan-400" />
                  Edit Profile
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>

              <form onSubmit={handleChangePassword} className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-violet-400" />
                  Change Password
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Current Password</label>
                  <input
                    type="password"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingPw}
                  className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {savingPw ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* Digital Ticket Modal */}
      {ticketModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full bg-[#070c1f] border border-violet-500/30 rounded-3xl p-5 sm:p-7 space-y-4 my-8 relative">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-white">Your Digital Event Pass</h3>
              <button
                onClick={() => setTicketModalBooking(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <DigitalTicket booking={{ ...ticketModalBooking, user }} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
