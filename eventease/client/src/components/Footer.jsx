import { Link } from 'react-router-dom';
import { Sparkles, Mail, Phone, MapPin, Globe, Share2, MessageSquare } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050814] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                Event<span className="gradient-text">Ease</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Smart event management &amp; instant digital ticket booking platform connecting audiences with unforgettable live experiences.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#social-web"
                onClick={(e) => e.preventDefault()}
                aria-label="Website"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-violet-600/30 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#social-share"
                onClick={(e) => e.preventDefault()}
                aria-label="Social"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-blue-600/30 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <Link
                to="/contact"
                aria-label="Contact Support"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-cyan-600/30 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
              >
                <MessageSquare className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="text-slate-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/events" className="text-slate-400 hover:text-white transition-colors">Explore Events</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/login" className="text-slate-400 hover:text-white transition-colors">Login / Register</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              {['Technology', 'Music', 'Sports', 'Workshops', 'Cultural Events', 'Business'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/events?category=${encodeURIComponent(cat)}`}
                    className="text-slate-400 hover:text-cyan-300 transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                <span>support@eventease.demo</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>+91 80 4123 7890</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Bengaluru, Karnataka, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} EventEase – Smart Event Management &amp; Booking System. All rights reserved.</p>
          <p>Built with the MERN Stack</p>
        </div>
      </div>
    </footer>
  );
}
