import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Smartphone,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  QrCode,
  CreditCard,
  Info,
  ArrowLeft,
} from 'lucide-react';
import api, { formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';

const UPI_APPS = [
  { id: 'Google Pay', label: 'Google Pay', badge: 'GPay' },
  { id: 'PhonePe', label: 'PhonePe', badge: 'Pe' },
  { id: 'Paytm', label: 'Paytm', badge: 'Paytm' },
  { id: 'Other UPI', label: 'Other UPI Apps', badge: 'UPI' },
];

export default function PaymentPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [config, setConfig] = useState({ paymentMode: 'demo', razorpayConfigured: false, demoUpiHandle: 'eventease.demo@upi' });
  const [loading, setLoading] = useState(true);

  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [paymentSession, setPaymentSession] = useState(null);
  const [upiQrUri, setUpiQrUri] = useState('');
  const [busy, setBusy] = useState(false);
  const [failedMessage, setFailedMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [bookingRes, cfgRes] = await Promise.all([
          api.get(`/bookings/${bookingId}`),
          api.get('/payments/config'),
        ]);
        const b = bookingRes.data.booking;
        setBooking(b);
        setConfig(cfgRes.data);

        if (b.bookingStatus === 'confirmed' && b.paymentStatus === 'paid') {
          navigate(`/booking/${b._id}/confirmation`, { replace: true });
          return;
        }
      } catch {
        showToast('Could not load booking payment details', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [bookingId, navigate, showToast]);

  const handleInitDemoOrder = async () => {
    setFailedMessage('');
    setBusy(true);
    try {
      const { data } = await api.post('/payments/create-order', {
        bookingId: booking._id,
        method: 'upi_demo',
        upiApp: selectedUpiApp,
        upiId: upiId.trim(),
      });
      setPaymentSession(data.payment);
      setUpiQrUri(data.upiQrUri);
      showToast('Demo UPI payment session initialized', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to start payment session', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoVerify = async (outcome) => {
    if (!paymentSession) return;
    setBusy(true);
    setFailedMessage('');
    try {
      const { data } = await api.post('/payments/verify-demo', {
        bookingId: booking._id,
        paymentId: paymentSession._id,
        outcome,
        upiApp: selectedUpiApp,
        upiId: upiId.trim(),
      });

      setBooking(data.booking);

      if (data.success) {
        showToast('Payment verified! Generating your digital ticket...', 'success');
        navigate(`/booking/${booking._id}/confirmation`, {
          state: { booking: data.booking, payment: data.payment },
          replace: true,
        });
      } else {
        setPaymentSession(null);
        setFailedMessage(data.message || 'Simulated payment failed. No ticket was issued.');
        showToast('Demo payment marked as failed', 'error');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment verification failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRazorpayPay = async () => {
    setBusy(true);
    setFailedMessage('');
    try {
      const { data } = await api.post('/payments/create-order', {
        bookingId: booking._id,
        method: 'razorpay',
      });

      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
          document.body.appendChild(script);
        });
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'EventEase',
        description: `${booking.event?.title} (${booking.ticketCategory} x ${booking.quantity})`,
        order_id: data.order.id,
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/verify-razorpay', {
              bookingId: booking._id,
              paymentId: data.payment._id,
              ...response,
            });
            showToast('Razorpay payment verified!', 'success');
            navigate(`/booking/${booking._id}/confirmation`, {
              state: { booking: verifyRes.data.booking },
              replace: true,
            });
          } catch (err) {
            showToast(err.response?.data?.message || 'Signature verification failed', 'error');
          }
        },
        theme: { color: '#7c3aed' },
      });

      rzp.on('payment.failed', (resp) => {
        setFailedMessage(resp.error?.description || 'Razorpay test payment failed');
      });

      rzp.open();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not launch Razorpay checkout', 'error');
    } finally {
      setBusy(false);
    }
  };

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
        <h2 className="font-display font-bold text-2xl text-white">Booking Not Found</h2>
        <Link to="/events" className="btn-primary px-5 py-2.5 rounded-xl text-sm text-white inline-block">
          Explore Events
        </Link>
      </div>
    );
  }

  const previewQr =
    upiQrUri ||
    `upi://pay?pa=${config.demoUpiHandle}&pn=EventEase%20Demo&am=${booking.totalAmount}&cu=INR&tn=Booking%20${booking.bookingId}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 text-xs sm:text-sm">
        {[
          { num: 1, label: 'Select Tickets', active: true },
          { num: 2, label: 'Booking Summary', active: true },
          { num: 3, label: 'UPI Payment', active: true },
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

      {/* Clearly Labelled Demo Payment Banner */}
      <div className="rounded-2xl p-4 sm:p-5 bg-amber-500/10 border border-amber-400/35 flex items-start gap-3.5">
        <AlertTriangle className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="font-display font-bold text-amber-200 uppercase tracking-wide">
            DEMO PAYMENT MODE ACTIVE {config.razorpayConfigured ? '(OR USE RAZORPAY TEST MODE BELOW)' : ''}
          </p>
          <p className="text-amber-100/85 leading-relaxed">
            For college demonstration, UPI payments use explicit server-side simulation. EventEase <strong>never collects UPI PINs or banking passwords</strong> and never confirms a booking without server verification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: UPI Payment Interface */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-cyan-400" />
              UPI Payment Interface
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {booking.paymentStatus?.toUpperCase()}
            </span>
          </div>

          {failedMessage && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-start gap-3 text-rose-200 text-sm">
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Payment Failed</p>
                <p className="text-xs mt-0.5">{failedMessage}</p>
              </div>
            </div>
          )}

          {/* UPI App Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Select UPI App
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {UPI_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  disabled={Boolean(paymentSession)}
                  onClick={() => setSelectedUpiApp(app.id)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    selectedUpiApp === app.id
                      ? 'bg-violet-600/25 border-violet-500 text-white shadow-lg shadow-violet-600/15'
                      : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span className="block font-display font-bold text-sm">{app.badge}</span>
                  <span className="block text-[11px] text-slate-400 mt-0.5">{app.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* QR Code + UPI ID */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 p-4 rounded-2xl bg-slate-950/65 border border-white/10 items-center">
            <div className="sm:col-span-5 flex flex-col items-center gap-2">
              <div className="p-3 rounded-xl bg-white">
                <QRCodeCanvas value={previewQr} size={132} level="M" />
              </div>
              <span className="text-[11px] text-cyan-300 font-medium flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" /> Scan UPI QR (Demo)
              </span>
            </div>

            <div className="sm:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Your UPI ID (Optional VPA for Demo Receipt)
                </label>
                <input
                  type="text"
                  value={upiId}
                  disabled={Boolean(paymentSession)}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="example@okaxis"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white/5 text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-cyan-400" /> Payment Instructions
                </p>
                <p>1. Choose your preferred UPI app above.</p>
                <p>2. Click &ldquo;Initialize Demo Payment&rdquo; to create a server payment record.</p>
                <p>3. Simulate either a Verified Success or Payment Failure.</p>
              </div>
            </div>
          </div>

          {/* Demo Payment Action Buttons */}
          {!paymentSession ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={busy}
                onClick={handleInitDemoOrder}
                className="btn-primary w-full py-3.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {busy ? 'Creating Payment Session...' : 'Initialize Demo UPI Payment'}
              </button>

              {config.razorpayConfigured && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRazorpayPay}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm text-white bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/40 flex items-center justify-center gap-2 transition-colors"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay via Razorpay (Test Mode)
                </button>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-violet-950/50 border border-violet-500/40 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">
                  Payment Ref: <strong className="font-mono text-cyan-300">{paymentSession.paymentId}</strong>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                  Awaiting Demo Verification
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Choose the simulated gateway outcome below to test end-to-end backend verification:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoVerify('success')}
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Simulate Payment Success
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoVerify('failed')}
                  className="py-3 px-4 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Simulate Payment Failed
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-2xl p-6 space-y-4 border border-white/10">
            <h2 className="font-display font-bold text-lg text-white">Booking Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Booking ID</span>
                <span className="font-mono font-bold text-cyan-300">{booking.bookingId}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Event</span>
                <span className="text-white font-medium text-right">{booking.event?.title}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Date</span>
                <span className="text-white">{formatDate(booking.event?.date)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Category</span>
                <span className="text-white">{booking.ticketCategory}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Tickets</span>
                <span className="text-white">{booking.quantity}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="font-display font-bold text-white">Total Payable</span>
              <span className="font-display font-extrabold text-3xl gradient-text">
                {formatCurrency(booking.totalAmount)}
              </span>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Save &amp; pay later from My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
