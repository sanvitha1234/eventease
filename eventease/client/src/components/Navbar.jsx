import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Ticket,
  Radio,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-all px-3.5 py-2 rounded-xl flex items-center gap-1.5 ${
      isActive
        ? 'text-white bg-gradient-to-r from-violet-600/30 to-blue-600/25 border border-violet-400/35 shadow-sm'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#040714]/85 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:rotate-3 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-extrabold text-xl tracking-tight text-white">
              Event<span className="gradient-text">Ease</span>
            </span>
            <span className="text-[10px] text-cyan-300 tracking-[0.18em] uppercase font-semibold">
              Live Stage &amp; Passes
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/events" className={navLinkClass}>
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            Browse Live Shows
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Studio
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-all"
                >
                  <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                  My Passes
                </Link>
              )}

              <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white uppercase">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="text-sm text-slate-200 font-medium max-w-[110px] truncate">
                  {user?.name}
                </span>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-1.5"
              >
                <Ticket className="w-4 h-4" />
                Join Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#070b1c] px-4 py-4 space-y-2">
          <NavLink to="/" end onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">
            Home
          </NavLink>
          <NavLink to="/events" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">
            Browse Live Shows
          </NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">
            About Us
          </NavLink>
          <NavLink to="/contact" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">
            Contact Us
          </NavLink>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setOpen(false)}
                  className="btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-white flex items-center justify-center gap-2"
                >
                  <UserIcon className="w-4 h-4" />
                  {isAdmin ? 'Admin Studio' : 'My Dashboard'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/20"
                >
                  Logout ({user?.name})
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-center bg-white/10 text-white"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-white"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
