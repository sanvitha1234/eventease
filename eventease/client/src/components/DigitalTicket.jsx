import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Download,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function DigitalTicket({ booking }) {
  const ticketRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const { showToast } = useToast();

  if (!booking || booking.bookingStatus !== 'confirmed') {
    return (
      <div className="glass-card rounded-2xl p-8 text-center border border-amber-500/30">
        <p className="font-display font-bold text-lg text-amber-300">
          Digital Ticket Not Available Yet
        </p>
        <p className="text-sm text-slate-400 mt-1">
          A digital event ticket is generated only after payment verification and booking confirmation.
        </p>
      </div>
    );
  }

  const event = booking.event || {};
  const qrValue =
    booking.qrPayload ||
    JSON.stringify({
      app: 'EventEase',
      bookingId: booking.bookingId,
      event: event.title,
      category: booking.ticketCategory,
      qty: booking.quantity,
    });

  const downloadPdfFallback = () => {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [760, 340] });
    // Dark navy background
    pdf.setFillColor(10, 15, 36);
    pdf.rect(0, 0, 760, 340, 'F');
    // Top gradient-like accent bar
    pdf.setFillColor(124, 58, 237);
    pdf.rect(0, 0, 760, 14, 'F');

    pdf.setTextColor(167, 139, 250);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.text('EVENTEASE OFFICIAL DIGITAL PASS', 32, 48);

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(22);
    pdf.text(String(event.title || 'EventEase Event').slice(0, 48), 32, 82);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(203, 213, 225);
    pdf.text(`Date & Time: ${formatDate(event.date)} | ${event.time || ''}`, 32, 118);
    pdf.text(`Venue: ${event.venue || ''}, ${event.location || ''}`, 32, 140);
    pdf.text(`Ticket Category: ${booking.ticketCategory}  |  Admit: ${booking.quantity}`, 32, 162);
    pdf.text(`Amount Paid: INR ${booking.totalAmount}  |  Payment: ${booking.paymentStatus?.toUpperCase()}`, 32, 184);

    pdf.setDrawColor(139, 92, 246);
    pdf.setLineWidth(1);
    pdf.line(540, 28, 540, 312);

    pdf.setTextColor(34, 211, 238);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('BOOKING ID', 565, 58);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(15);
    pdf.text(booking.bookingId, 565, 80);

    // Embed QR canvas directly from DOM
    const qrCanvas = ticketRef.current?.querySelector('canvas');
    if (qrCanvas) {
      const qrImg = qrCanvas.toDataURL('image/png');
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(575, 100, 130, 130, 8, 8, 'F');
      pdf.addImage(qrImg, 'PNG', 585, 110, 110, 110);
    }

    pdf.setFontSize(9);
    pdf.setTextColor(148, 163, 184);
    pdf.text('Present this QR pass at the venue gate.', 565, 255);
    pdf.save(`EventEase-Ticket-${booking.bookingId}.pdf`);
  };

  const handleDownloadPdf = async () => {
    if (!ticketRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#060918',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`EventEase-Ticket-${booking.bookingId}.pdf`);
      showToast('Digital ticket PDF downloaded!', 'success');
    } catch {
      // Fallback vector PDF if external image host blocks CORS
      downloadPdfFallback();
      showToast('Digital ticket PDF downloaded!', 'success');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Ticket Card Wrapper */}
      <div
        ref={ticketRef}
        className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0e1433] via-[#12163b] to-[#0a1026] border border-violet-500/35 shadow-2xl shadow-violet-950/60"
      >
        {/* Top Neon Accent Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400" />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Main Left Concert Pass Section */}
          <div className="lg:col-span-8 p-6 sm:p-8 relative flex flex-col justify-between gap-6">
            {/* Subtle background event artwork */}
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <img
                src={resolveImageUrl(event.image)}
                alt=""
                crossOrigin="anonymous"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1029] via-[#0b1029]/85 to-[#0b1029]" />
            </div>

            {/* Header Row */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-md">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="font-display font-bold text-lg text-white">EventEase</span>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300 font-semibold">
                    Official Digital Pass
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {booking.paymentRef?.isDemo ? 'PAID (DEMO VERIFIED)' : 'PAID & CONFIRMED'}
              </div>
            </div>

            {/* Event Title & Artwork Thumbnail */}
            <div className="relative z-10 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              <div className="w-full sm:w-32 h-28 rounded-2xl overflow-hidden border border-white/15 shrink-0 bg-slate-900">
                <img
                  src={resolveImageUrl(event.image)}
                  alt={event.title}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-500/25 border border-violet-400/30 text-[11px] font-semibold text-violet-200">
                  {event.category || 'Live Event'}
                </span>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl text-white leading-tight">
                  {event.title}
                </h3>
                <p className="text-xs text-slate-300">
                  Attendee: <strong className="text-white">{booking.user?.name || 'Guest'}</strong>
                </p>
              </div>
            </div>

            {/* Event Info Grid */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-xs">
              <div>
                <p className="text-slate-400 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-violet-400" /> Date
                </p>
                <p className="font-semibold text-white">{formatDate(event.date)}</p>
              </div>
              <div>
                <p className="text-slate-400 flex items-center gap-1 mb-1">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" /> Showtime
                </p>
                <p className="font-semibold text-white">{booking.showtime || event.time || 'TBA'}</p>
              </div>
              <div>
                <p className="text-slate-400 flex items-center gap-1 mb-1">
                  <Ticket className="w-3.5 h-3.5 text-blue-400" /> Tier &amp; Qty
                </p>
                <p className="font-semibold text-white">
                  {booking.ticketCategory} &times; {booking.quantity}
                </p>
              </div>
              <div>
                <p className="text-slate-400 flex items-center gap-1 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Amount Paid
                </p>
                <p className="font-bold text-cyan-300">{formatCurrency(booking.totalAmount)}</p>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-pink-400 shrink-0" />
              <span>
                {event.venue}{event.location ? `, ${event.location}` : ''}
              </span>
            </div>
          </div>

          {/* Perforated Divider & Right QR Stub */}
          <div className="lg:col-span-4 relative border-t-2 lg:border-t-0 lg:border-l-2 border-dashed border-violet-400/35 bg-[#080d22]/90 p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4">
            {/* Ticket Notch Circles */}
            <div className="hidden lg:block w-7 h-7 rounded-full bg-[#060918] border border-violet-500/30 absolute -top-3.5 -left-3.5" />
            <div className="hidden lg:block w-7 h-7 rounded-full bg-[#060918] border border-violet-500/30 absolute -bottom-3.5 -left-3.5" />

            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Booking Reference</p>
              <p className="font-mono font-extrabold text-lg text-cyan-300 tracking-wider">
                {booking.bookingId}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white shadow-xl shadow-black/40">
              <QRCodeCanvas value={qrValue} size={140} level="M" includeMargin={false} />
            </div>

            <div className="space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-violet-600/30 border border-violet-400/30 text-xs font-bold text-white">
                ADMIT {booking.quantity} {booking.quantity === 1 ? 'PERSON' : 'PEOPLE'}
              </span>
              {booking.checkedIn && (
                <p className="text-[11px] text-emerald-400 font-bold">
                  VERIFIED &amp; CHECKED IN
                </p>
              )}
              <p className="text-[11px] text-slate-400">
                Scan QR code at venue entry gate
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Download PDF Button */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="btn-primary px-6 py-3 rounded-xl font-semibold text-sm text-white inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Generating PDF...' : 'Download Ticket (PDF)'}
        </button>
      </div>
    </div>
  );
}
