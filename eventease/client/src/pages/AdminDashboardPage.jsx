import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  CalendarPlus,
  Ticket,
  Users,
  CreditCard,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  X,
  Upload,
  TrendingUp,
  IndianRupee,
  UserCheck,
  UserX,
  MailOpen,
  QrCode,
  Megaphone,
  Download,
  Radio,
  Send,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  'Music',
  'Entertainment',
  'Technology',
  'Cultural Events',
  'Sports',
  'Workshops',
  'Education',
  'Business',
];

const LIVE_STATUSES = ['Upcoming', 'Live Now', 'Fast Filling', 'Housefull', 'Ended'];
const PIE_COLORS = ['#10b981', '#f59e0b', '#64748b', '#06b6d4'];

const emptyEventForm = {
  title: '',
  description: '',
  category: 'Music',
  date: '',
  time: '07:00 PM',
  endTime: '10:30 PM',
  venue: '',
  city: 'Bengaluru',
  location: 'Bengaluru, Karnataka',
  language: 'English',
  duration: '3 hrs',
  ageLimit: '16+',
  liveStatus: 'Upcoming',
  sourceTag: 'Live Show Listing',
  image: '',
  organizerName: 'EventEase Live',
  organizerOrg: 'EventEase Partner',
  organizerEmail: 'shows@eventease.demo',
  isFeatured: false,
  isTrending: false,
  offerTag: '',
  status: 'upcoming',
  showtimes: [{ label: '07:00 PM', stage: 'Main Stage', availability: 'Available' }],
  artists: [{ name: '', role: 'Headliner' }],
  highlightsText: 'Instant digital QR entry\nVerified seating tiers',
  ticketCategories: [
    { name: 'Standard Pass', price: 799, totalSeats: 150, availableSeats: 150, description: 'General arena access' },
  ],
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState(null);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingSearch, setBookingSearch] = useState('');
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [payments, setPayments] = useState([]);
  const [messages, setMessages] = useState([]);

  // Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);

  // User booking history modal
  const [historyUser, setHistoryUser] = useState(null);
  const [userHistoryBookings, setUserHistoryBookings] = useState([]);

  // Ticket Check-In Scanner state
  const [scanCode, setScanCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);

  // Broadcast notification state
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    type: 'event',
    eventId: '',
  });
  const [broadcasting, setBroadcasting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, evRes, bkRes, usRes, payRes, msgRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/events?limit=100&status=all'),
        api.get('/admin/bookings'),
        api.get('/admin/users'),
        api.get('/admin/payments'),
        api.get('/admin/messages'),
      ]);
      setOverview(ovRes.data);
      setEvents(evRes.data.events || []);
      setBookings(bkRes.data.bookings || []);
      setUsersList(usRes.data.users || []);
      setPayments(payRes.data.payments || []);
      setMessages(msgRes.data.messages || []);
    } catch {
      showToast('Failed to load admin studio data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateEvent = () => {
    setEditingEventId(null);
    setEventForm(emptyEventForm);
    setEventModalOpen(true);
  };

  const openEditEvent = (ev) => {
    setEditingEventId(ev._id);
    setEventForm({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'Music',
      date: ev.date ? new Date(ev.date).toISOString().split('T')[0] : '',
      time: ev.time || '',
      endTime: ev.endTime || '',
      venue: ev.venue || '',
      city: ev.city || '',
      location: ev.location || '',
      language: ev.language || 'English',
      duration: ev.duration || '2 hrs 30 mins',
      ageLimit: ev.ageLimit || 'All Ages',
      liveStatus: ev.liveStatus || 'Upcoming',
      sourceTag: ev.sourceTag || 'Live Show Listing',
      image: ev.image || '',
      organizerName: ev.organizer?.name || '',
      organizerOrg: ev.organizer?.organization || '',
      organizerEmail: ev.organizer?.email || '',
      isFeatured: Boolean(ev.isFeatured),
      isTrending: Boolean(ev.isTrending),
      offerTag: ev.offerTag || '',
      status: ev.status || 'upcoming',
      showtimes: ev.showtimes?.length
        ? ev.showtimes
        : [{ label: ev.time || '07:00 PM', stage: 'Main Stage', availability: 'Available' }],
      artists: ev.artists?.length ? ev.artists : [{ name: '', role: 'Headliner' }],
      highlightsText: (ev.highlights || []).join('\n'),
      ticketCategories: ev.ticketCategories?.length ? ev.ticketCategories : emptyEventForm.ticketCategories,
    });
    setEventModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploadingImg(true);
    try {
      const { data } = await api.post('/events/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setEventForm((prev) => ({ ...prev, image: data.imageUrl }));
      showToast('Show banner uploaded!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Image upload failed', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      const payload = {
        title: eventForm.title,
        description: eventForm.description,
        category: eventForm.category,
        date: eventForm.date,
        time: eventForm.time,
        endTime: eventForm.endTime,
        venue: eventForm.venue,
        city: eventForm.city,
        location: eventForm.location,
        language: eventForm.language,
        duration: eventForm.duration,
        ageLimit: eventForm.ageLimit,
        isLiveShow: true,
        liveStatus: eventForm.liveStatus,
        sourceTag: eventForm.sourceTag,
        image: eventForm.image,
        organizer: {
          name: eventForm.organizerName,
          organization: eventForm.organizerOrg,
          email: eventForm.organizerEmail,
        },
        isFeatured: eventForm.isFeatured,
        isTrending: eventForm.isTrending,
        offerTag: eventForm.offerTag,
        status: eventForm.status,
        showtimes: eventForm.showtimes.filter((s) => s.label.trim()),
        artists: eventForm.artists.filter((a) => a.name.trim()),
        highlights: eventForm.highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        ticketCategories: eventForm.ticketCategories.map((c) => ({
          name: c.name,
          price: Number(c.price),
          totalSeats: Number(c.totalSeats),
          availableSeats: editingEventId ? Number(c.availableSeats) : Number(c.totalSeats),
          description: c.description || '',
        })),
      };

      if (editingEventId) {
        await api.put(`/events/${editingEventId}`, payload);
        showToast('Live show updated!', 'success');
      } else {
        await api.post('/events', payload);
        showToast('Live show published!', 'success');
      }
      setEventModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save show', 'error');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleQuickLiveStatus = async (eventId, liveStatus) => {
    try {
      await api.patch(`/events/${eventId}/live-status`, { liveStatus });
      setEvents((prev) => prev.map((e) => (e._id === eventId ? { ...e, liveStatus } : e)));
      showToast(`Live status changed to ${liveStatus}`, 'success');
    } catch {
      showToast('Failed to update live status', 'error');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this show permanently?')) return;
    try {
      await api.delete(`/events/${id}`);
      showToast('Show deleted', 'info');
      loadAll();
    } catch {
      showToast('Failed to delete show', 'error');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, bookingStatus) => {
    try {
      await api.patch(`/admin/bookings/${bookingId}`, { bookingStatus });
      showToast(`Booking marked as ${bookingStatus}`, 'success');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleVerifyCheckIn = async (e) => {
    e.preventDefault();
    if (!scanCode.trim()) return;
    setScanning(true);
    setScanResult(null);
    try {
      const { data } = await api.post('/admin/verify-ticket', {
        bookingId: scanCode.trim(),
        markCheckedIn: true,
      });
      setScanResult(data);
      showToast(data.message, 'success');
      loadAll();
    } catch (err) {
      setScanResult({
        valid: false,
        message: err.response?.data?.message || 'Invalid booking reference',
      });
    } finally {
      setScanning(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setBroadcasting(true);
    try {
      const { data } = await api.post('/admin/broadcast', broadcastForm);
      showToast(data.message, 'success');
      setBroadcastForm({ title: '', message: '', type: 'event', eventId: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Broadcast failed', 'error');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle-status`);
      showToast(data.message, 'success');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleViewUserHistory = async (u) => {
    setHistoryUser(u);
    try {
      const { data } = await api.get(`/admin/users/${u._id}/bookings`);
      setUserHistoryBookings(data.bookings || []);
    } catch {
      setUserHistoryBookings([]);
    }
  };

  const handleMarkMessageRead = async (id) => {
    try {
      await api.patch(`/admin/messages/${id}/read`);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, status: 'read' } : m)));
      showToast('Message marked as read', 'info');
    } catch {
      showToast('Failed to update message', 'error');
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.delete(`/admin/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      showToast('Message deleted', 'info');
    } catch {
      showToast('Failed to delete message', 'error');
    }
  };

  const exportCsv = (filename, headers, rows) => {
    const csvContent = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'success');
  };

  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length;

  const navItems = [
    { id: 'overview', label: 'Analytics Overview', icon: LayoutDashboard },
    { id: 'events', label: 'Manage Live Shows', icon: CalendarPlus, count: events.length },
    { id: 'checkin', label: 'Gate QR Check-In', icon: QrCode },
    { id: 'bookings', label: 'Manage Bookings', icon: Ticket, count: bookings.length },
    { id: 'users', label: 'Manage Users', icon: Users, count: usersList.length },
    { id: 'payments', label: 'Manage Payments', icon: CreditCard, count: payments.length },
    { id: 'broadcast', label: 'Broadcast Alerts', icon: Megaphone },
    { id: 'messages', label: 'Contact Messages', icon: MessageSquare, count: unreadMessagesCount },
  ];

  const filteredBookings = bookings.filter((b) =>
    !bookingSearch.trim()
      ? true
      : b.bookingId.toLowerCase().includes(bookingSearch.trim().toLowerCase()) ||
        b.user?.name?.toLowerCase().includes(bookingSearch.trim().toLowerCase())
  );

  const filteredUsers = usersList.filter((u) =>
    !userSearch.trim()
      ? true
      : u.name.toLowerCase().includes(userSearch.trim().toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.trim().toLowerCase())
  );

  return (
    <DashboardLayout
      title="Admin Show Studio"
      badge="Live Control Center"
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
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Users', value: overview?.stats?.totalUsers || 0, icon: Users, color: 'text-cyan-400 bg-cyan-500/15' },
                  { label: 'Live Shows', value: overview?.stats?.totalEvents || 0, icon: Radio, color: 'text-rose-400 bg-rose-500/15' },
                  { label: 'Upcoming', value: overview?.stats?.upcomingEventsCount || 0, icon: TrendingUp, color: 'text-blue-400 bg-blue-500/15' },
                  { label: 'Total Bookings', value: overview?.stats?.totalBookings || 0, icon: Ticket, color: 'text-violet-400 bg-violet-500/15' },
                  {
                    label: 'Verified Revenue',
                    value: formatCurrency(overview?.stats?.totalRevenue || 0),
                    icon: IndianRupee,
                    color: 'text-emerald-400 bg-emerald-500/15',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="glass-card rounded-2xl p-5 flex items-center gap-3.5">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400 truncate">{card.label}</p>
                        <p className="font-display font-extrabold text-xl text-white truncate">{card.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3 Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Verified Revenue Trend</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={overview?.charts?.revenueTrend || []}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.65} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.05} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid rgba(139,92,246,0.4)',
                            borderRadius: '12px',
                            color: '#fff',
                          }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" fill="url(#revGrad)" strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Shows by Category</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview?.charts?.categoryDistribution || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid rgba(34,211,238,0.4)',
                            borderRadius: '12px',
                            color: '#fff',
                          }}
                        />
                        <Bar dataKey="events" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-3 glass-card rounded-2xl p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Booking Mix</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={overview?.charts?.bookingStatusDistribution || []}
                          dataKey="count"
                          nameKey="status"
                          innerRadius={45}
                          outerRadius={75}
                          paddingAngle={4}
                        >
                          {(overview?.charts?.bookingStatusDistribution || []).map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid rgba(139,92,246,0.4)',
                            borderRadius: '12px',
                            color: '#fff',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Bookings Table */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h3 className="font-display font-bold text-lg text-white">Recent Bookings</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-3 pr-4">Booking ID</th>
                        <th className="py-3 pr-4">User</th>
                        <th className="py-3 pr-4">Show</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 pr-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {(overview?.recentBookings || []).map((b) => (
                        <tr key={b._id} className="text-slate-200">
                          <td className="py-3 pr-4 font-mono text-cyan-300 font-semibold">{b.bookingId}</td>
                          <td className="py-3 pr-4">{b.user?.name}</td>
                          <td className="py-3 pr-4">{b.event?.title}</td>
                          <td className="py-3 pr-4 font-semibold">{formatCurrency(b.totalAmount)}</td>
                          <td className="py-3 pr-4 uppercase text-xs font-bold">{b.bookingStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MANAGE LIVE SHOWS */}
          {activeTab === 'events' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-white">Manage Live Shows &amp; Events</h2>
                  <p className="text-xs text-slate-400">Publish shows with multi-slot showtimes, artists, and live status controls.</p>
                </div>
                <button
                  onClick={openCreateEvent}
                  className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Live Show
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {events.map((ev) => (
                  <div key={ev._id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                    <div className="relative h-40">
                      <img src={resolveImageUrl(ev.image)} alt={ev.title} className="h-full w-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-950/80 text-cyan-300 border border-white/15">
                        {ev.city || ev.location}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-violet-300">{ev.category}</span>
                          <span className="text-xs text-emerald-300 font-semibold">
                            {ev.availableSeats}/{ev.totalSeats} seats
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-white line-clamp-1">{ev.title}</h3>
                        <p className="text-xs text-slate-400">
                          {formatDate(ev.date)} &bull; {ev.time} &bull; {ev.venue}
                        </p>

                        {/* Quick Live Status Selector */}
                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">Live Status:</span>
                          <select
                            value={ev.liveStatus || 'Upcoming'}
                            onChange={(e) => handleQuickLiveStatus(ev._id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-950 border border-white/15 text-xs font-semibold text-cyan-300"
                          >
                            {LIVE_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                        <button
                          onClick={() => openEditEvent(ev)}
                          className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit Show
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(ev._id)}
                          className="flex-1 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GATE QR TICKET CHECK-IN VERIFIER */}
          {activeTab === 'checkin' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl text-white">Gate Ticket Verifier &amp; Check-In</h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Enter or scan a guest&apos;s Booking ID (e.g. <span className="font-mono text-cyan-300">EE-2026-DEMO01</span>) to verify payment authenticity and admit them at the venue gate.
                </p>
              </div>

              <form onSubmit={handleVerifyCheckIn} className="glass-card rounded-2xl p-6 space-y-4 border border-cyan-400/30">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15">
                    <QrCode className="w-5 h-5 text-cyan-400 shrink-0" />
                    <input
                      type="text"
                      value={scanCode}
                      onChange={(e) => setScanCode(e.target.value)}
                      placeholder="Enter Booking ID (e.g. EE-2026-DEMO01)"
                      className="w-full bg-transparent text-sm font-mono text-white placeholder-slate-500 focus:outline-none uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={scanning}
                    className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold text-white shrink-0"
                  >
                    {scanning ? 'Verifying...' : 'Verify & Check In'}
                  </button>
                </div>

                {scanResult && (
                  <div
                    className={`p-4 rounded-xl border text-sm space-y-2 ${
                      scanResult.valid
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                        : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
                    }`}
                  >
                    <p className="font-bold">{scanResult.message}</p>
                    {scanResult.booking && (
                      <div className="text-xs space-y-1 text-slate-200 pt-1">
                        <p>Guest: <strong>{scanResult.booking.user?.name}</strong> ({scanResult.booking.user?.email})</p>
                        <p>Show: <strong>{scanResult.booking.event?.title}</strong></p>
                        <p>
                          Tier: <strong>{scanResult.booking.ticketCategory}</strong> &times;{' '}
                          <strong>{scanResult.booking.quantity}</strong> ({scanResult.booking.showtime || scanResult.booking.event?.time})
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* MANAGE BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-display font-bold text-xl text-white">Manage Bookings</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/75 border border-white/10 w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      placeholder="Search Booking ID or user..."
                      className="w-full bg-transparent text-sm text-white focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() =>
                      exportCsv(
                        'eventease-bookings.csv',
                        ['BookingID', 'Attendee', 'Email', 'Show', 'Category', 'Quantity', 'Amount', 'BookingStatus', 'PaymentStatus'],
                        filteredBookings.map((b) => [
                          b.bookingId,
                          b.user?.name,
                          b.user?.email,
                          b.event?.title,
                          b.ticketCategory,
                          b.quantity,
                          b.totalAmount,
                          b.bookingStatus,
                          b.paymentStatus,
                        ])
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-3 pr-4">Booking ID</th>
                      <th className="py-3 pr-4">Attendee</th>
                      <th className="py-3 pr-4">Show</th>
                      <th className="py-3 pr-4">Passes</th>
                      <th className="py-3 pr-4">Payment</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredBookings.map((b) => (
                      <tr key={b._id} className="text-slate-200">
                        <td className="py-3.5 pr-4 font-mono text-cyan-300 font-bold">{b.bookingId}</td>
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-white">{b.user?.name}</p>
                          <p className="text-[11px] text-slate-400">{b.user?.email}</p>
                        </td>
                        <td className="py-3.5 pr-4">{b.event?.title}</td>
                        <td className="py-3.5 pr-4">
                          {b.quantity}x {b.ticketCategory} ({formatCurrency(b.totalAmount)})
                        </td>
                        <td className="py-3.5 pr-4 uppercase text-xs font-bold">{b.paymentStatus}</td>
                        <td className="py-3.5 pr-4 uppercase text-xs font-bold">{b.bookingStatus}</td>
                        <td className="py-3.5">
                          <select
                            value={b.bookingStatus}
                            onChange={(e) => handleUpdateBookingStatus(b._id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE USERS */}
          {activeTab === 'users' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-display font-bold text-xl text-white">Manage Users</h2>
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/75 border border-white/10 w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full bg-transparent text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Phone</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 pr-4">Bookings</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="text-slate-200">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-white">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </td>
                        <td className="py-3.5 pr-4">{u.phone}</td>
                        <td className="py-3.5 pr-4 uppercase text-xs font-bold text-violet-300">{u.role}</td>
                        <td className="py-3.5 pr-4">{u.bookingCount || 0}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              u.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="py-3.5 flex items-center gap-2">
                          <button
                            onClick={() => handleViewUserHistory(u)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                          >
                            History
                          </button>
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleToggleUserStatus(u._id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                u.isActive
                                  ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                                  : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                              }`}
                            >
                              {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display font-bold text-xl text-white">Payment Transactions</h2>
                <button
                  onClick={() =>
                    exportCsv(
                      'eventease-payments.csv',
                      ['PaymentID', 'BookingID', 'User', 'Amount', 'Method', 'UPIApp', 'Demo', 'Status'],
                      payments.map((p) => [
                        p.paymentId,
                        p.booking?.bookingId || 'N/A',
                        p.user?.name,
                        p.amount,
                        p.method,
                        p.upiApp,
                        p.isDemo,
                        p.status,
                      ])
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-cyan-400" />
                  Export CSV
                </button>
              </div>
              <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-3 pr-4">Payment ID</th>
                      <th className="py-3 pr-4">Booking ID</th>
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 pr-4">Method / App</th>
                      <th className="py-3 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {payments.map((p) => (
                      <tr key={p._id} className="text-slate-200">
                        <td className="py-3.5 pr-4 font-mono text-cyan-300 font-semibold">{p.paymentId}</td>
                        <td className="py-3.5 pr-4 font-mono">{p.booking?.bookingId || 'N/A'}</td>
                        <td className="py-3.5 pr-4">{p.user?.name}</td>
                        <td className="py-3.5 pr-4 font-bold">{formatCurrency(p.amount)}</td>
                        <td className="py-3.5 pr-4">
                          {p.method} {p.upiApp ? `(${p.upiApp})` : ''} {p.isDemo ? '• DEMO' : ''}
                        </td>
                        <td className="py-3.5 pr-4 uppercase text-xs font-bold">
                          <span
                            className={`px-2.5 py-0.5 rounded-full ${
                              p.status === 'success'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : p.status === 'failed'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BROADCAST ALERTS */}
          {activeTab === 'broadcast' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl text-white">Broadcast Live Alerts</h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Send real-time show updates, gate-open notices, or special offers directly to users&apos; notification centers.
                </p>
              </div>

              <form onSubmit={handleBroadcast} className="glass-card rounded-2xl p-6 space-y-4 border border-violet-500/30">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Audience</label>
                  <select
                    value={broadcastForm.eventId}
                    onChange={(e) => setBroadcastForm((p) => ({ ...p, eventId: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm text-white"
                  >
                    <option value="">All Active Registered Users</option>
                    {events.map((ev) => (
                      <option key={ev._id} value={ev._id}>
                        Confirmed Attendees of: {ev.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Alert Title</label>
                  <input
                    type="text"
                    required
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Doors Open at 5:30 PM – Fred again.. India Tour"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={broadcastForm.message}
                    onChange={(e) => setBroadcastForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Write the announcement..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={broadcasting}
                  className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {broadcasting ? 'Sending Broadcast...' : 'Send Broadcast Alert'}
                </button>
              </form>
            </div>
          )}

          {/* CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <h2 className="font-display font-bold text-xl text-white">Contact Messages</h2>
              {messages.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-400 text-sm">
                  No contact messages received yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div
                      key={m._id}
                      className={`glass-card rounded-2xl p-5 space-y-3 ${
                        m.status === 'unread' ? 'border-cyan-500/40' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display font-bold text-white text-base">{m.subject}</h3>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                m.status === 'unread'
                                  ? 'bg-cyan-500/20 text-cyan-300'
                                  : 'bg-white/10 text-slate-400'
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            From: <strong className="text-slate-200">{m.name}</strong> ({m.email}) &bull;{' '}
                            {new Date(m.createdAt).toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {m.status === 'unread' && (
                            <button
                              onClick={() => handleMarkMessageRead(m._id)}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <MailOpen className="w-3.5 h-3.5" /> Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteMessage(m._id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 bg-slate-950/50 p-3.5 rounded-xl border border-white/5">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ADD / EDIT LIVE SHOW MODAL */}
      {eventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEvent}
            className="glass-card rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-5 my-8 border border-violet-500/30 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-white">
                {editingEventId ? 'Edit Live Show' : 'Publish New Live Show'}
              </h3>
              <button type="button" onClick={() => setEventModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Show Title</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={eventForm.category}
                  onChange={(e) => setEventForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Live Status</label>
                <select
                  value={eventForm.liveStatus}
                  onChange={(e) => setEventForm((p) => ({ ...p, liveStatus: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white"
                >
                  {LIVE_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Show Date</label>
                <input
                  type="date"
                  required
                  value={eventForm.date}
                  onChange={(e) => setEventForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Primary Time</label>
                <input
                  type="text"
                  required
                  value={eventForm.time}
                  onChange={(e) => setEventForm((p) => ({ ...p, time: e.target.value }))}
                  placeholder="07:00 PM"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Venue Name</label>
                <input
                  type="text"
                  required
                  value={eventForm.venue}
                  onChange={(e) => setEventForm((p) => ({ ...p, venue: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={eventForm.city}
                  onChange={(e) => setEventForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Location</label>
                <input
                  type="text"
                  required
                  value={eventForm.location}
                  onChange={(e) => setEventForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="Bengaluru, Karnataka"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Language</label>
                <input
                  type="text"
                  value={eventForm.language}
                  onChange={(e) => setEventForm((p) => ({ ...p, language: e.target.value }))}
                  placeholder="English / Hindi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Duration</label>
                <input
                  type="text"
                  value={eventForm.duration}
                  onChange={(e) => setEventForm((p) => ({ ...p, duration: e.target.value }))}
                  placeholder="2 hrs 30 mins"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Age Limit</label>
                <input
                  type="text"
                  value={eventForm.ageLimit}
                  onChange={(e) => setEventForm((p) => ({ ...p, ageLimit: e.target.value }))}
                  placeholder="16+ / All Ages"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div className="sm:col-span-3 space-y-2">
                <label className="block text-xs font-semibold text-slate-300">Show Banner Image (URL or Upload)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={eventForm.image}
                    onChange={(e) => setEventForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://... or upload an image"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                  />
                  <label className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                    <Upload className="w-4 h-4" />
                    {uploadingImg ? 'Uploading...' : 'Upload Banner'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Show Description</label>
                <textarea
                  rows={3}
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Offer Tag (Optional)</label>
                <input
                  type="text"
                  value={eventForm.offerTag}
                  onChange={(e) => setEventForm((p) => ({ ...p, offerTag: e.target.value }))}
                  placeholder="Fast Filling • 15% Off"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-6 pt-5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={eventForm.isFeatured}
                    onChange={(e) => setEventForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  />
                  Featured Spotlight
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={eventForm.isTrending}
                    onChange={(e) => setEventForm((p) => ({ ...p, isTrending: e.target.checked }))}
                  />
                  Trending Show
                </label>
              </div>
            </div>

            {/* Showtimes Builder */}
            <div className="space-y-2.5 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-sm text-white">Live Showtimes &amp; Stages</h4>
                <button
                  type="button"
                  onClick={() =>
                    setEventForm((p) => ({
                      ...p,
                      showtimes: [...p.showtimes, { label: '09:00 PM', stage: 'Main Stage', availability: 'Available' }],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-400"
                >
                  + Add Showtime
                </button>
              </div>
              {eventForm.showtimes.map((st, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Time (e.g. 07:30 PM)"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...eventForm.showtimes];
                      next[idx].label = e.target.value;
                      setEventForm((p) => ({ ...p, showtimes: next }));
                    }}
                    className="sm:col-span-4 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Stage / Screen"
                    value={st.stage}
                    onChange={(e) => {
                      const next = [...eventForm.showtimes];
                      next[idx].stage = e.target.value;
                      setEventForm((p) => ({ ...p, showtimes: next }));
                    }}
                    className="sm:col-span-5 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  />
                  <select
                    value={st.availability}
                    onChange={(e) => {
                      const next = [...eventForm.showtimes];
                      next[idx].availability = e.target.value;
                      setEventForm((p) => ({ ...p, showtimes: next }));
                    }}
                    className="sm:col-span-3 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Fast Filling">Fast Filling</option>
                    <option value="Housefull">Housefull</option>
                  </select>
                </div>
              ))}
            </div>

            {/* Ticket Categories */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-sm text-white">Ticket Categories &amp; Pricing</h4>
                <button
                  type="button"
                  onClick={() =>
                    setEventForm((p) => ({
                      ...p,
                      ticketCategories: [
                        ...p.ticketCategories,
                        { name: 'VIP Pass', price: 1999, totalSeats: 60, availableSeats: 60, description: '' },
                      ],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-400"
                >
                  + Add Tier
                </button>
              </div>

              {eventForm.ticketCategories.map((cat, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-950/60 border border-white/10">
                  <input
                    type="text"
                    required
                    placeholder="Tier Name"
                    value={cat.name}
                    onChange={(e) => {
                      const next = [...eventForm.ticketCategories];
                      next[idx].name = e.target.value;
                      setEventForm((p) => ({ ...p, ticketCategories: next }));
                    }}
                    className="sm:col-span-4 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Price (INR)"
                    value={cat.price}
                    onChange={(e) => {
                      const next = [...eventForm.ticketCategories];
                      next[idx].price = e.target.value;
                      setEventForm((p) => ({ ...p, ticketCategories: next }));
                    }}
                    className="sm:col-span-3 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Seats"
                    value={cat.totalSeats}
                    onChange={(e) => {
                      const next = [...eventForm.ticketCategories];
                      next[idx].totalSeats = e.target.value;
                      if (!editingEventId) next[idx].availableSeats = e.target.value;
                      setEventForm((p) => ({ ...p, ticketCategories: next }));
                    }}
                    className="sm:col-span-3 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                  />
                  {eventForm.ticketCategories.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEventForm((p) => ({
                          ...p,
                          ticketCategories: p.ticketCategories.filter((_, i) => i !== idx),
                        }))
                      }
                      className="sm:col-span-2 py-2 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-white/10 text-sm font-semibold text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEvent}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {savingEvent ? 'Saving...' : editingEventId ? 'Update Show' : 'Publish Live Show'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* USER BOOKING HISTORY MODAL */}
      {historyUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl max-w-2xl w-full p-6 space-y-4 border border-violet-500/30">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-white">
                  Booking History: {historyUser.name}
                </h3>
                <p className="text-xs text-slate-400">{historyUser.email}</p>
              </div>
              <button onClick={() => setHistoryUser(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            {userHistoryBookings.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No bookings found for this user.</p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {userHistoryBookings.map((b) => (
                  <div key={b._id} className="p-3.5 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-white">{b.event?.title}</p>
                      <p className="text-slate-400">
                        {b.bookingId} &bull; {b.quantity}x {b.ticketCategory}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-cyan-300">{formatCurrency(b.totalAmount)}</p>
                      <p className="uppercase text-[10px] font-bold text-slate-300">{b.bookingStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
