import React, { useState, useEffect } from 'react';
import { Compass, Sparkles, Plus, Calendar, MapPin, Search, Grid, TrendingUp, AlertCircle, Trash2, Heart, Copy, Shield, BookOpen, Clock } from 'lucide-react';
import { Trip, User } from '../types';

interface DashboardProps {
  user: User;
  onPlanTrip: () => void;
  onViewTrip: (tripId: string) => void;
  onLogout: () => void;
}

export default function Dashboard({ user, onPlanTrip, onViewTrip, onLogout }: DashboardProps) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTrips = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/trips?search=${encodeURIComponent(search)}&sort=${sort}`, {
        headers: {
          'Authorization': user.id
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch trips');
      setTrips(data.trips || []);
    } catch (err: any) {
      setError(err.message || 'Could not fetch saved trips.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [search, sort]);

  const handleDelete = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this trip itinerary?')) return;

    try {
      const res = await fetch(`/api/trips/${tripId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': user.id
        }
      });
      if (res.ok) {
        setTrips(prev => prev.filter(t => t.id !== tripId));
      } else {
        alert('Failed to delete trip.');
      }
    } catch (err) {
      alert('Error deleting trip.');
    }
  };

  const handleToggleBookmark = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/trips/${tripId}/bookmark`, {
        method: 'POST',
        headers: {
          'Authorization': user.id
        }
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setTrips(prev => prev.map(t => t.id === tripId ? data.trip : t));
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  const handleDuplicate = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/trips/${tripId}/duplicate`, {
        method: 'POST',
        headers: {
          'Authorization': user.id
        }
      });
      const data = await res.json();
      if (res.ok && data.trip) {
        setTrips(prev => [data.trip, ...prev]);
        alert('Trip duplicated successfully!');
      }
    } catch (err) {
      console.error('Error duplicating trip:', err);
    }
  };

  // Stats logic
  const totalTrips = trips.length;
  const totalBudgetSpent = trips.reduce((acc, curr) => acc + curr.budgetLimit, 0);
  const avgDuration = totalTrips > 0 ? Math.round(trips.reduce((acc, curr) => acc + curr.days, 0) / totalTrips) : 0;

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 min-h-screen">
      {/* Welcome Banner Card / Bento Hero */}
      <div className="relative bg-linear-to-br from-blue-600 via-blue-700 to-teal-500 rounded-[2.5rem] p-8 sm:p-10 text-white shadow-xl shadow-blue-100 dark:shadow-none overflow-hidden border border-blue-500/10">
        {/* Modern decorative smooth mesh gradient light elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full translate-x-12 -translate-y-12 filter blur-3xl opacity-60" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-300/20 rounded-full -translate-x-12 translate-y-12 filter blur-2xl opacity-50" />
        <div className="absolute top-1/2 left-1/3 w-96 h-96 bg-blue-400/20 rounded-full filter blur-3xl opacity-30 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-white/15 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-orange-300 fill-orange-300/10" /> Connected to Gemini AI Engine
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight font-display">
              Welcome back, {user.name}!
            </h2>
            <p className="text-white/90 text-sm sm:text-base max-w-2xl leading-relaxed">
              Your travels, perfectly arranged. Enter your criteria and watch our digital concierge engineer an hour-by-hour custom itinerary.
            </p>
          </div>
          <button
            onClick={onPlanTrip}
            className="px-6 py-3.5 bg-white text-blue-600 hover:bg-slate-50 font-bold text-xs rounded-2xl shadow-lg shadow-blue-900/15 hover:shadow-blue-900/25 transition-all duration-300 transform active:scale-95 flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Plan New Adventure</span>
          </button>
        </div>
      </div>

      {/* Quick Statistics Row as Bento grid blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] shadow-lg shadow-slate-100/50 dark:shadow-none flex items-center gap-5 hover:scale-[1.02] transition-transform duration-300">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Compass className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-widest block">Trips Planned</span>
            <span className="text-xl font-black text-slate-900 dark:text-white leading-none mt-1.5 block font-display">{totalTrips} Trips</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] shadow-lg shadow-slate-100/50 dark:shadow-none flex items-center gap-5 hover:scale-[1.02] transition-transform duration-300">
          <div className="p-4 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-2xl">
            <TrendingUp className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-widest block">Allocated Budget</span>
            <span className="text-xl font-black text-slate-900 dark:text-white leading-none mt-1.5 block font-display">${totalBudgetSpent.toLocaleString()} USD</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] shadow-lg shadow-slate-100/50 dark:shadow-none flex items-center gap-5 hover:scale-[1.02] transition-transform duration-300">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-2xl">
            <Clock className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-widest block">Avg. Trip Length</span>
            <span className="text-xl font-black text-slate-900 dark:text-white leading-none mt-1.5 block font-display">{avgDuration} Days</span>
          </div>
        </div>
      </div>

      {/* Main Content: Search, Filter & Saved Trips Grid */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white font-display">Your Saved Trips</h3>
            <p className="text-xs text-slate-400 font-medium">All customized AI travel plans, duplicate templates, and drafts.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destination..."
                className="w-full pl-10 pr-3 py-2.5 bg-white dark:bg-[#131926] dark:text-slate-200 text-xs rounded-xl border border-slate-200/60 dark:border-slate-800/80 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Sort Select */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 bg-white dark:bg-[#131926] dark:text-slate-200 text-xs rounded-xl border border-slate-200/60 dark:border-slate-800/80 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="newest">Newest First</option>
              <option value="budget_asc">Budget: Low to High</option>
              <option value="budget_desc">Budget: High to Low</option>
              <option value="days_asc">Duration: Short to Long</option>
              <option value="days_desc">Duration: Long to Short</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-2xl flex items-center gap-3 text-red-650 dark:text-red-400 text-xs">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white dark:bg-[#131926] border border-slate-150 dark:border-slate-800/40 rounded-[2.5rem] p-6 h-56 animate-pulse space-y-4">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-md w-1/2" />
                <div className="h-12 bg-slate-50 dark:bg-slate-850 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2.5rem] p-8 max-w-md mx-auto space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-full inline-block text-blue-600">
              <Compass className="w-8 h-8 animate-spin-slow" />
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No trips generated yet</h4>
            <p className="text-xs text-slate-400">Enter a destination to let our AI design an optimal schedule for you.</p>
            <button
              onClick={onPlanTrip}
              className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              Start Planning
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div
                key={trip.id}
                onClick={() => onViewTrip(trip.id)}
                className="group bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2.5rem] p-6 hover:border-slate-300 dark:hover:border-slate-750 transition-all duration-300 hover:shadow-xl shadow-sm hover:shadow-slate-100 dark:hover:shadow-none cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex gap-2.5">
                      <span className="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                        <MapPin className="w-4.5 h-4.5" />
                      </span>
                      <div>
                        <h4 className="text-base font-black text-slate-950 dark:text-white leading-tight font-display group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {trip.destination}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{trip.country}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => handleToggleBookmark(e, trip.id)}
                        className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-500 transition-all cursor-pointer"
                        title="Bookmark trip"
                      >
                        <Heart className={`w-4 h-4 ${trip.isBookmarked ? 'text-rose-500 fill-rose-500' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => handleDuplicate(e, trip.id)}
                        className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-500 transition-all cursor-pointer"
                        title="Duplicate trip"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, trip.id)}
                        className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-550 transition-all cursor-pointer"
                        title="Delete itinerary"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-450 line-clamp-2 italic mb-5 leading-relaxed">
                    "{trip.notes || 'Custom generated itinerary matching travel style parameters.'}"
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] font-black text-slate-450 dark:text-slate-500">
                  <div className="flex gap-2.5">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{trip.days} Days</span>
                    </span>
                    <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full font-bold">
                      {trip.travelStyle}
                    </span>
                  </div>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">
                    {trip.budgetLimit.toLocaleString()} {trip.currency}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
