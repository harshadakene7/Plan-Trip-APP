import React, { useState } from 'react';
import { Compass, Mail, Lock, User, Sparkles, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

interface AuthPagesProps {
  isRegisterInitial: boolean;
  onAuthSuccess: (token: string, user: any) => void;
  onBackToLanding: () => void;
}

export default function AuthPages({ isRegisterInitial, onAuthSuccess, onBackToLanding }: AuthPagesProps) {
  const [isRegister, setIsRegister] = useState(isRegisterInitial);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Quick validations
    if (isRegister && !name.trim()) {
      return setError('Name is required');
    }
    if (!email.trim() || !email.includes('@')) {
      return setError('Please enter a valid email address');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setIsLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setError('');
    // Mock successful popup login inside iframe environments
    setTimeout(() => {
      onAuthSuccess('user-guest', {
        id: 'user-guest',
        name: 'Ken Harshada (Google)',
        email: 'keneharshada6@gmail.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      });
      setIsLoading(false);
    }, 1000);
  };

  const handleGuestLogin = () => {
    setIsLoading(true);
    setError('');
    setTimeout(() => {
      onAuthSuccess('user-guest', {
        id: 'user-guest',
        name: 'Guest Traveler',
        email: 'guest@example.com',
        role: 'user',
        createdAt: new Date().toISOString()
      });
      setIsLoading(false);
    }, 600);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) return;
    setForgotSent(true);
    setTimeout(() => {
      setShowForgotModal(false);
      setForgotSent(false);
      setForgotEmail('');
      alert('Password reset link has been simulated and sent to your email!');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      {/* Background decoration elements */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-400/10 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-teal-400/10 rounded-full filter blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
        {/* Brand Header */}
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 mb-6 mx-auto cursor-pointer group"
        >
          <div className="p-2 bg-blue-600 rounded-xl text-white group-hover:rotate-12 transition-transform">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <span className="text-xl font-black bg-linear-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">Plan Trip</span>
        </button>

        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-none">
            {isRegister ? 'Create your travel account' : 'Welcome back, explorer!'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {isRegister ? 'Start mapping your custom daily itineraries.' : 'Sign in to access your saved trips and charts.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-xs font-medium text-center">
            {error}
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember me & forgot password */}
          {!isRegister && (
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mt-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-blue-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 mt-2"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>{isRegister ? 'Sign Up' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">or join via</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
        </div>

        {/* Third-party buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-1.12 2.76-2.38 3.6v3h3.84c2.25-2.07 3.54-5.12 3.54-8.7c0-.44-.04-.88-.1-1.33z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.84-3c-1.07.72-2.45 1.16-4.09 1.16-3.15 0-5.81-2.13-6.76-5H1.27v3.1A11.98 11.98 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.24 14.25A7.16 7.16 0 0 1 4.8 12c0-.79.13-1.57.38-2.3V6.6H1.27a11.96 11.96 0 0 0 0 10.8l3.97-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.98 11.98 0 0 0 1.27 6.6l3.97 3.15c.95-2.87 3.61-5 6.76-5z"
              />
            </svg>
            <span>Google</span>
          </button>
          <button
            onClick={handleGuestLogin}
            disabled={isLoading}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span>Guest Bypass</span>
          </button>
        </div>

        {/* Switch mode */}
        <div className="text-center mt-6">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Simulate Forgot Password</h3>
            <p className="text-xs text-slate-500 mb-4">Enter your email and we will simulate a reset verification flow.</p>
            <form onSubmit={handleForgotPassword} className="space-y-3">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
              <div className="flex justify-end gap-2 text-xs font-semibold pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotSent}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {forgotSent ? 'Sending...' : 'Send Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
