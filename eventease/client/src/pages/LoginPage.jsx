import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Mail, Lock, Sparkles, X, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState(1);
  const [demoCode, setDemoCode] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const performLogin = async (loginEmail, loginPassword) => {
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(loginEmail.trim(), loginPassword);
      showToast(`Welcome back, ${loggedInUser.name}!`, 'success');

      const fromPath = location.state?.from?.pathname;
      if (loggedInUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (fromPath && !fromPath.startsWith('/admin')) {
        navigate(fromPath, { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Cannot reach EventEase server. Please make sure the backend server is running on port 5000.'
          : 'Login failed. Please verify your credentials.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setResetBusy(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: resetEmail });
      if (data.demoResetToken) {
        setDemoCode(data.demoResetToken);
        setResetToken(data.demoResetToken);
      }
      setResetStep(2);
      showToast('Password reset code generated', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not process request', 'error');
    } finally {
      setResetBusy(false);
    }
  };

  const handleCompleteReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setResetBusy(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, password: newPassword });
      showToast('Password updated! Please log in with your new password.', 'success');
      setForgotOpen(false);
      setResetStep(1);
      setDemoCode('');
      setNewPassword('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid or expired reset code', 'error');
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="glass-card rounded-3xl p-7 sm:p-8 border border-violet-500/25 shadow-2xl">
          <div className="text-center space-y-2 mb-7">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center mx-auto shadow-lg shadow-violet-600/30">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">Welcome Back</h1>
            <p className="text-sm text-slate-400">Sign in to access your EventEase account</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs sm:text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 mt-2"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Signing In...' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-semibold">
              Register now
            </Link>
          </p>
        </div>

        {/* Demo quick-login helper for college lab evaluation */}
        <div className="glass-card rounded-2xl p-4 border border-cyan-500/20 text-xs text-slate-300 space-y-2.5">
          <p className="font-semibold text-cyan-300 uppercase tracking-wider text-[11px]">
            One-Click Demo Login (Password: Password@123)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setEmail('user@eventease.com');
                setPassword('Password@123');
                performLogin('user@eventease.com', 'Password@123');
              }}
              className="px-3 py-2.5 rounded-lg bg-white/5 hover:bg-violet-600/25 border border-white/10 hover:border-violet-400/40 text-left transition-colors"
            >
              <span className="block font-semibold text-white">Demo User</span>
              <span className="text-[11px] text-slate-400">user@eventease.com</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setEmail('admin@eventease.com');
                setPassword('Password@123');
                performLogin('admin@eventease.com', 'Password@123');
              }}
              className="px-3 py-2.5 rounded-lg bg-white/5 hover:bg-cyan-600/25 border border-white/10 hover:border-cyan-400/40 text-left transition-colors"
            >
              <span className="block font-semibold text-white">Demo Admin</span>
              <span className="text-[11px] text-slate-400">admin@eventease.com</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl max-w-md w-full p-6 border border-violet-500/30 space-y-4 relative">
            <button
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-cyan-400" />
              <h3 className="font-display font-bold text-lg text-white">Reset Password</h3>
            </div>

            {resetStep === 1 ? (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Enter your registered email address to generate a password reset code.
                </p>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                  placeholder="Registered email"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={resetBusy}
                  className="btn-primary w-full py-3 rounded-xl text-sm font-semibold text-white"
                >
                  {resetBusy ? 'Generating...' : 'Send Reset Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompleteReset} className="space-y-4">
                {demoCode && (
                  <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs text-cyan-200">
                    Demo Reset Code (SMTP not configured): <strong className="font-mono">{demoCode}</strong>
                  </div>
                )}
                <input
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  required
                  placeholder="Enter reset code"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="New password (min 6 chars)"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/75 border border-white/10 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={resetBusy}
                  className="btn-primary w-full py-3 rounded-xl text-sm font-semibold text-white"
                >
                  {resetBusy ? 'Updating...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
