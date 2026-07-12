import React, { useState } from 'react';
import { Compass, Sparkles, MapPin, Calendar, Users, DollarSign, ArrowLeft, Heart, Copy, Trash2, Printer, Check, Star, Shield, HelpCircle, Phone, Clock, PieChart as PieIcon, CloudRain, Briefcase } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Trip, User } from '../types';
import MapMock from '../components/MapMock';

interface TripDetailsPageProps {
  user: User;
  trip: Omit<Trip, 'id' | 'userId' | 'createdAt'> & { id?: string; userId?: string; createdAt?: string };
  isFreshGeneration: boolean;
  onSaveFreshTrip?: (tripData: any) => void;
  onBack: () => void;
  onToggleBookmark?: (tripId: string) => void;
  onDuplicate?: (tripId: string) => void;
}

export default function TripDetailsPage({
  user,
  trip,
  isFreshGeneration,
  onSaveFreshTrip,
  onBack,
  onToggleBookmark,
  onDuplicate
}: TripDetailsPageProps) {
  const [activeDay, setActiveDay] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviews, setReviews] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [notesEditing, setNotesEditing] = useState(false);
  const [editedNotes, setEditedNotes] = useState(trip.notes || '');

  // Extract itinerary days
  const days = trip.itinerary.days || [];
  const currentDayData = days.find(d => d.dayNumber === activeDay) || days[0];

  // Map points for MapMock dynamically based on active day's activities and hotel
  const getMapPoints = () => {
    if (!currentDayData) return [];
    const pts = [];
    const acts = currentDayData.activities;

    // Hotel
    if (currentDayData.hotelRecommendation) {
      pts.push({
        id: 'pt-hotel',
        name: currentDayData.hotelRecommendation.name,
        type: 'hotel' as const,
        location: currentDayData.hotelRecommendation.location,
        x: 40,
        y: 55
      });
    }

    // Food
    if (acts.breakfast) {
      pts.push({
        id: 'pt-breakfast',
        name: acts.breakfast.title,
        type: 'food' as const,
        location: acts.breakfast.location,
        x: 25,
        y: 35
      });
    }
    if (acts.lunch) {
      pts.push({
        id: 'pt-lunch',
        name: acts.lunch.title,
        type: 'food' as const,
        location: acts.lunch.location,
        x: 50,
        y: 20
      });
    }
    if (acts.dinner) {
      pts.push({
        id: 'pt-dinner',
        name: acts.dinner.title,
        type: 'food' as const,
        location: acts.dinner.location,
        x: 75,
        y: 45
      });
    }

    // Sights
    if (acts.morning) {
      pts.push({
        id: 'pt-morning',
        name: acts.morning.title,
        type: 'sight' as const,
        location: acts.morning.location,
        x: 15,
        y: 75
      });
    }
    if (acts.afternoon) {
      pts.push({
        id: 'pt-afternoon',
        name: acts.afternoon.title,
        type: 'sight' as const,
        location: acts.afternoon.location,
        x: 60,
        y: 70
      });
    }
    if (acts.evening) {
      pts.push({
        id: 'pt-evening',
        name: acts.evening.title,
        type: 'sight' as const,
        location: acts.evening.location,
        x: 85,
        y: 25
      });
    }

    return pts;
  };

  // Prepare Recharts Budget Pie Chart data
  const chartData = [
    { name: 'Accommodation', value: trip.budgetBreakdown.accommodation, color: '#3b82f6' },
    { name: 'Food', value: trip.budgetBreakdown.food, color: '#f97316' },
    { name: 'Transportation', value: trip.budgetBreakdown.transportation, color: '#14b8a6' },
    { name: 'Activities', value: trip.budgetBreakdown.activities, color: '#a855f7' },
    { name: 'Shopping', value: trip.budgetBreakdown.shopping, color: '#ec4899' },
    { name: 'Miscellaneous', value: trip.budgetBreakdown.miscellaneous, color: '#64748b' }
  ];

  const handleSave = async () => {
    if (!onSaveFreshTrip) return;
    setIsSaving(true);
    try {
      await onSaveFreshTrip({
        ...trip,
        notes: editedNotes
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateNotes = async () => {
    if (!trip.id) return;
    try {
      const res = await fetch(`/api/trips/${trip.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': user.id
        },
        body: JSON.stringify({
          notes: editedNotes
        })
      });
      if (res.ok) {
        setNotesEditing(false);
        trip.notes = editedNotes;
        alert('Trip notes updated successfully!');
      }
    } catch (err) {
      console.error('Error updating notes:', err);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': user.id
        },
        body: JSON.stringify({
          tripId: trip.id || 'fresh-trip',
          rating: reviewRating,
          comment: reviewComment
        })
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews(prev => [data.review, ...prev]);
        setReviewComment('');
        alert('Review submitted successfully!');
      }
    } catch (err) {
      console.error('Error adding review:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 min-h-screen print:bg-white print:text-black">
      {/* Print-Only Title block */}
      <div className="hidden print:block text-center space-y-2 border-b border-slate-300 pb-6">
        <h1 className="text-3xl font-black">{trip.destination}, {trip.country}</h1>
        <p className="text-sm text-slate-500">Customized Travel Itinerary generated by Plan Trip</p>
        <p className="text-xs">Prepared for {user.name} ({user.email})</p>
      </div>

      {/* Top action controls bar */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5 print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex gap-2">
          {isFreshGeneration ? (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2.5 bg-linear-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-orange-300 fill-orange-300/10" />
              <span>{isSaving ? 'Saving Trip...' : 'Save Trip to Dashboard'}</span>
            </button>
          ) : (
            <>
              {onToggleBookmark && trip.id && (
                <button
                  onClick={() => onToggleBookmark(trip.id!)}
                  className={`p-2.5 bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-rose-500 hover:border-slate-300 transition-all ${
                    trip.isBookmarked ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' : ''
                  }`}
                  title="Bookmark trip"
                >
                  <Heart className={`w-4 h-4 ${trip.isBookmarked ? 'fill-rose-500' : ''}`} />
                </button>
              )}
              {onDuplicate && trip.id && (
                <button
                  onClick={() => onDuplicate(trip.id!)}
                  className="p-2.5 bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-blue-500 hover:border-slate-300 transition-all"
                  title="Duplicate plan"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </>
          )}
          <button
            onClick={handlePrint}
            className="p-2.5 bg-white dark:bg-[#131926] border border-slate-200/60 dark:border-slate-800 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            title="Export to PDF / Print"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Destination Hero Banner */}
      <div className="relative bg-slate-900 text-white rounded-[2.5rem] overflow-hidden h-72 shadow-xl border border-slate-100 dark:border-slate-800/40">
        {/* Placeholder image or nice Unsplash overlay depending on destination */}
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 hover:scale-105" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/10" />

        <div className="absolute bottom-8 left-8 right-8 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-blue-600 rounded-full text-[9px] font-black uppercase tracking-wider">
                {trip.travelStyle}
              </span>
              <span className="text-xs text-slate-300 font-bold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {trip.country}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none font-display">{trip.destination}</h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-medium mt-1 leading-relaxed">
              {trip.itinerary.summary}
            </p>
          </div>

          <div className="flex gap-5 shrink-0 text-xs font-semibold text-slate-300 border-l md:border-l-0 md:border-t border-white/15 pl-4 md:pl-0 pt-4 md:pt-0">
            <div className="flex flex-col md:items-center">
              <span className="text-[10px] text-slate-450 uppercase font-black">Duration</span>
              <div className="flex items-center gap-1.5 mt-1">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="text-white font-black">{trip.days} Days</span>
              </div>
            </div>
            <div className="flex flex-col md:items-center">
              <span className="text-[10px] text-slate-450 uppercase font-black">Group Size</span>
              <div className="flex items-center gap-1.5 mt-1">
                <Users className="w-4.5 h-4.5 text-teal-400" />
                <span className="text-white font-black">{trip.travelers} Pax</span>
              </div>
            </div>
            <div className="flex flex-col md:items-center">
              <span className="text-[10px] text-slate-450 uppercase font-black">Budget</span>
              <div className="flex items-center gap-1.5 mt-1">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 font-black">{trip.budgetLimit} {trip.currency}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Day Wise Schedules & Interactive Map */}
        <div className="lg:col-span-8 space-y-8">
          {/* Day Selection Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200/50 dark:border-slate-800">
            {days.map((d) => (
              <button
                key={d.dayNumber}
                onClick={() => setActiveDay(d.dayNumber)}
                className={`px-4 py-2 text-xs font-black rounded-xl border shrink-0 transition-all cursor-pointer ${
                  activeDay === d.dayNumber
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/15'
                    : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-850 hover:bg-slate-50 text-slate-600 dark:text-slate-400'
                }`}
              >
                Day {d.dayNumber}
              </button>
            ))}
          </div>

          {/* Active Day Header */}
          {currentDayData && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-widest">
                  Day Theme
                </span>
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full" />
                <span className="text-xs text-slate-400">Hour-by-hour routing list</span>
              </div>
              <h3 className="text-lg font-black text-slate-950 dark:text-white leading-tight">
                {currentDayData.theme}
              </h3>
            </div>
          )}

          {/* Schedulers Cards */}
          {currentDayData && (
            <div className="space-y-4">
              {Object.entries(currentDayData.activities).map(([key, act]) => {
                if (!act) return null;
                const item = act as any;
                const labelMap: Record<string, string> = {
                  breakfast: '🍳 Breakfast Spot',
                  morning: '🧭 Morning Highlight',
                  lunch: '🍜 Lunch Dining',
                  afternoon: '🏛️ Afternoon Tour',
                  evening: '🌅 Evening Vibe',
                  dinner: '🥂 Gourmet Dinner'
                };
                return (
                  <div
                    key={key}
                    className="flex flex-col sm:flex-row gap-4 p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-2xl hover:border-slate-300 dark:hover:border-slate-800 transition-all shadow-xs group"
                  >
                    <div className="sm:w-28 shrink-0 flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">{item.time}</span>
                        <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-extrabold uppercase mt-1">
                          {labelMap[key] || key}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <h4 className="text-sm font-extrabold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[10px] font-semibold text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {item.location}
                        </span>
                        {item.cost > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md font-bold">
                            Estimated: {item.cost} {trip.currency}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Interactive Route Map */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Itinerary Route Map</h3>
            <MapMock destination={trip.destination} points={getMapPoints()} />
          </div>

          {/* Hotel Recommendations */}
          {currentDayData?.hotelRecommendation && (
            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-display">Day Accommodation Match</h3>
              <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2.5rem] p-6 flex flex-col md:flex-row gap-6 hover:shadow-lg transition-all">
                {/* Visual placeholder of hotel card */}
                <div className="w-full md:w-48 h-32 bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden relative shrink-0">
                  <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80')` }} />
                  <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-md flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-white" /> {currentDayData.hotelRecommendation.rating}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h4 className="text-base font-extrabold text-slate-950 dark:text-white leading-none">
                      {currentDayData.hotelRecommendation.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1 leading-none mt-1">
                      <MapPin className="w-3.5 h-3.5" /> {currentDayData.hotelRecommendation.location}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2.5">
                      {currentDayData.hotelRecommendation.description}
                    </p>
                    
                    {/* Amenities pill list */}
                    <div className="flex flex-wrap gap-1 pt-2">
                      {currentDayData.hotelRecommendation.amenities.map(a => (
                        <span key={a} className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border border-slate-150 dark:border-slate-850 px-2.5 py-0.5 rounded-full text-[9px] font-bold">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">Estimated Nightly Cost</span>
                      <span className="text-base font-black text-slate-950 dark:text-white leading-none mt-1 inline-block">
                        {currentDayData.hotelRecommendation.pricePerNight} {trip.currency} <span className="text-xs font-normal text-slate-400">/ night</span>
                      </span>
                    </div>

                    <a
                      href={currentDayData.hotelRecommendation.bookingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
                    >
                      Book Now
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Budgets & Packing Guidelines */}
        <div className="lg:col-span-4 space-y-8 print:col-span-12">
          {/* Notes Card */}
          <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] p-6 space-y-4 shadow-sm shadow-slate-100/30 dark:shadow-none">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-2">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-display">Trip Notes</h3>
              {!isFreshGeneration && (
                <button
                  onClick={() => {
                    if (notesEditing) {
                      handleUpdateNotes();
                    } else {
                      setNotesEditing(true);
                    }
                  }}
                  className="text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {notesEditing ? 'Save' : 'Edit'}
                </button>
              )}
            </div>
            {notesEditing ? (
              <textarea
                value={editedNotes}
                onChange={(e) => setEditedNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
              />
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                "{trip.notes || 'No special requests submitted. Enter comments, meal requests, or museums you want inside notes.'}"
              </p>
            )}
          </div>

          {/* Budget Breakdown Chart (Recharts!) */}
          <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] p-6 space-y-4 shadow-sm shadow-slate-100/30 dark:shadow-none">
            <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-display border-b border-slate-100 dark:border-slate-850 pb-2 flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-blue-500" />
              <span>Budget Breakdown</span>
            </h3>

            {/* Recharts Pie Chart container */}
            <div className="h-44 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} ${trip.currency}`, 'Allocated']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center space-y-0.5 pointer-events-none">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Spent</span>
                <span className="text-sm font-black text-slate-900 dark:text-white leading-none block">
                  {trip.budgetBreakdown.total} {trip.currency}
                </span>
              </div>
            </div>

            {/* Simple Legend */}
            <div className="space-y-1.5 pt-2">
              {chartData.map((item) => (
                <div key={item.name} className="flex justify-between items-center text-[11px] font-semibold text-slate-500">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200">
                    {item.value} {trip.currency}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Local Weather */}
          <div className="bg-gradient-to-br from-teal-500 to-emerald-600 dark:from-teal-600 dark:to-emerald-800 rounded-[2rem] p-6 text-white flex flex-col justify-between shadow-md shadow-teal-100/30 dark:shadow-none space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-teal-100 font-bold uppercase text-[9px] tracking-widest font-display">Weather Forecast</p>
                <h3 className="text-lg font-black mt-1 font-display">{trip.weather.condition}</h3>
              </div>
              <CloudRain className="w-8 h-8 opacity-90" />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-teal-100 font-bold block">Current Temp</span>
                <span className="text-3xl font-black leading-none inline-block mt-1">
                  {trip.weather.temp}°C
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-bold">Humidity: {trip.weather.humidity}%</span>
              </div>
            </div>

            <div className="p-3.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="text-[9px] text-teal-50 font-black block mb-1">Expert Packing Advice:</span>
              <p className="text-[11px] text-teal-50 leading-relaxed italic">
                "{trip.weather.packingAdvice}"
              </p>
            </div>
          </div>

          {/* Packing suggestions checklists */}
          <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] p-6 space-y-4 shadow-sm shadow-slate-100/30 dark:shadow-none">
            <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-display border-b border-slate-100 dark:border-slate-850 pb-2 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-teal-500" />
              <span>Suggested Packing List</span>
            </h3>
            <div className="space-y-2">
              {trip.itinerary.packingSuggestions.map((item, idx) => (
                <label key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                  <input type="checkbox" className="rounded-md border-slate-250 text-blue-600 focus:ring-blue-500 mt-0.5 cursor-pointer" />
                  <span className="font-medium">{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Emergency Numbers & Travel Concierge details */}
          <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] p-6 space-y-4 shadow-sm shadow-slate-100/30 dark:shadow-none">
            <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-display border-b border-slate-100 dark:border-slate-850 pb-2 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-orange-500" />
              <span>Emergency & Logistics</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between items-center">
                <span className="font-bold">Police Emergency</span>
                <span className="font-mono text-[11px] font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-100 dark:border-slate-850">{trip.itinerary.emergencyNumbers.police}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold">Medical / Ambulance</span>
                <span className="font-mono text-[11px] font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-100 dark:border-slate-850">{trip.itinerary.emergencyNumbers.medical}</span>
              </div>
              {trip.itinerary.emergencyNumbers.embassy && (
                <div className="space-y-1.5">
                  <span className="font-bold block">Consular Helpline</span>
                  <p className="font-mono text-[10px] text-slate-500 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850 break-all">
                    {trip.itinerary.emergencyNumbers.embassy}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Reviews & Feedback Panel */}
          {!isFreshGeneration && (
            <div className="bg-white dark:bg-[#131926] border border-slate-100 dark:border-slate-800/40 rounded-[2rem] p-6 space-y-4 shadow-sm shadow-slate-100/30 dark:shadow-none print:hidden">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-display border-b border-slate-100 dark:border-slate-850 pb-2">
                Leave Travel Feedback
              </h3>

              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="flex gap-1.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <Star className={`w-5 h-5 ${reviewRating >= star ? 'fill-amber-500' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience about this day's route, cafes, or sights..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
                  rows={3}
                />

                <button
                  type="submit"
                  className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-white dark:bg-slate-800 dark:hover:bg-slate-750 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Submit Review
                </button>
              </form>

              {/* Feedbacks list */}
              {reviews.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Feedbacks History</span>
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-850 text-[11px] space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{rev.userName}</span>
                        <div className="flex text-amber-500">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-500 italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
