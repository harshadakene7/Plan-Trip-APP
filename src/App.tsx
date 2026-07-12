import React, { useState, useEffect } from 'react';
import { Compass, User as UserIcon, LogOut, Moon, Sun, Menu, X, Shield, Sparkles } from 'lucide-react';
import { User, Trip } from './types';
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import PlanTripPage from './pages/PlanTripPage';
import TripDetailsPage from './pages/TripDetailsPage';
import ProfilePage from './pages/ProfilePage';
import AdminPanel from './pages/AdminPanel';
import Chatbot from './components/Chatbot';

export default function App() {
  const [page, setPage] = useState<'landing' | 'auth_login' | 'auth_register' | 'dashboard' | 'plan_trip' | 'trip_details' | 'profile' | 'admin'>('landing');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<any | null>(null);
  const [isFreshTrip, setIsFreshTrip] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Synchronize Dark Mode Class on Root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Read session on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('pt_token');
    const savedUser = localStorage.getItem('pt_user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        setPage('dashboard');
      } catch (e) {
        localStorage.removeItem('pt_token');
        localStorage.removeItem('pt_user');
      }
    }
  }, []);

  const handleAuthSuccess = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('pt_token', newToken);
    localStorage.setItem('pt_user', JSON.stringify(newUser));
    setPage('dashboard');
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('pt_token');
    localStorage.removeItem('pt_user');
    setPage('landing');
    setMobileMenuOpen(false);
  };

  const handleSaveFreshTrip = async (tripData: any) => {
    if (!token || !user) return;
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(tripData)
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setSelectedTrip(data.trip);
        setIsFreshTrip(false);
        alert('Itinerary saved to your dashboard successfully!');
        setPage('dashboard');
      } else {
        alert(data.error || 'Failed to save generated trip.');
      }
    } catch (err) {
      alert('Error connecting with backend to save trip.');
    }
  };

  const handleToggleBookmark = async (tripId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/trips/${tripId}/bookmark`, {
        method: 'POST',
        headers: { 'Authorization': token }
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setSelectedTrip(data.trip);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicate = async (tripId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/trips/${tripId}/duplicate`, {
        method: 'POST',
        headers: { 'Authorization': token }
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setSelectedTrip(data.trip);
        alert('Trip duplicate created successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewSavedTrip = async (tripId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/trips/${tripId}`, {
        headers: { 'Authorization': token }
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setSelectedTrip(data.trip);
        setIsFreshTrip(false);
        setPage('trip_details');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isAdmin = user?.role === 'admin' || user?.email === 'keneharshada6@gmail.com';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Header bar (Visible on non-landing, non-auth pages) */}
      {page !== 'landing' && page !== 'auth_login' && page !== 'auth_register' && user && (
        <header className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/80 z-40 print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Logo */}
            <button
              onClick={() => setPage('dashboard')}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-blue-600 rounded-xl text-white group-hover:rotate-12 transition-transform">
                <Compass className="w-4.5 h-4.5" />
              </div>
              <span className="text-base font-black tracking-tight bg-linear-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                Plan Trip
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-5">
              <button
                onClick={() => setPage('dashboard')}
                className={`text-xs font-bold transition-colors ${
                  page === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setPage('plan_trip')}
                className={`text-xs font-bold transition-colors ${
                  page === 'plan_trip' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Plan Wizard
              </button>
              <button
                onClick={() => setPage('profile')}
                className={`text-xs font-bold transition-colors ${
                  page === 'profile' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Profile Settings
              </button>
              {isAdmin && (
                <button
                  onClick={() => setPage('admin')}
                  className={`text-xs font-bold transition-colors flex items-center gap-1 ${
                    page === 'admin' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
            </nav>

            {/* Right Panel Actions */}
            <div className="hidden md:flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
              </button>

              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />

              {/* User badge */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {user.name.split(' ')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mobile Actions burger */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200/50 dark:border-slate-800 py-4 px-4 space-y-2">
              <button
                onClick={() => { setPage('dashboard'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
              >
                Dashboard
              </button>
              <button
                onClick={() => { setPage('plan_trip'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
              >
                Plan Wizard
              </button>
              <button
                onClick={() => { setPage('profile'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
              >
                Profile Settings
              </button>
              {isAdmin && (
                <button
                  onClick={() => { setPage('admin'); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
              <div className="h-px bg-slate-150 dark:bg-slate-800 my-2" />
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </header>
      )}

      {/* Pages Container */}
      <main className="relative min-h-[calc(100vh-4rem)]">
        {page === 'landing' && (
          <LandingPage
            onGetStarted={() => setPage('auth_register')}
            onLogin={() => setPage('auth_login')}
          />
        )}

        {(page === 'auth_login' || page === 'auth_register') && (
          <AuthPages
            isRegisterInitial={page === 'auth_register'}
            onAuthSuccess={handleAuthSuccess}
            onBackToLanding={() => setPage('landing')}
          />
        )}

        {page === 'dashboard' && user && (
          <Dashboard
            user={user}
            onPlanTrip={() => setPage('plan_trip')}
            onViewTrip={handleViewSavedTrip}
            onLogout={handleLogout}
          />
        )}

        {page === 'plan_trip' && user && (
          <PlanTripPage
            user={user}
            onTripGenerated={(freshTrip) => {
              setSelectedTrip(freshTrip);
              setIsFreshTrip(true);
              setPage('trip_details');
            }}
            onCancel={() => setPage('dashboard')}
          />
        )}

        {page === 'trip_details' && user && selectedTrip && (
          <TripDetailsPage
            user={user}
            trip={selectedTrip}
            isFreshGeneration={isFreshTrip}
            onSaveFreshTrip={handleSaveFreshTrip}
            onBack={() => setPage('dashboard')}
            onToggleBookmark={handleToggleBookmark}
            onDuplicate={handleDuplicate}
          />
        )}

        {page === 'profile' && user && (
          <ProfilePage
            user={user}
            onUpdateUser={(updatedFields) => {
              const updated = { ...user, ...updatedFields };
              setUser(updated);
              localStorage.setItem('pt_user', JSON.stringify(updated));
            }}
            onBack={() => setPage('dashboard')}
          />
        )}

        {page === 'admin' && user && (
          <AdminPanel
            user={user}
            onBack={() => setPage('dashboard')}
          />
        )}
      </main>

      {/* Persistent floating travel assistant chatbot */}
      <Chatbot />
    </div>
  );
}
