import React, { useState } from 'react';
import { Compass, Sparkles, MapPin, Calendar, Users, DollarSign, Train, Home, Check, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { User, Trip } from '../types';

interface PlanTripPageProps {
  user: User;
  onTripGenerated: (generatedTrip: Omit<Trip, 'id' | 'userId' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function PlanTripPage({ user, onTripGenerated, onCancel }: PlanTripPageProps) {
  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState('');
  const [country, setCountry] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budgetLimit, setBudgetLimit] = useState(1500);
  const [currency, setCurrency] = useState('USD');
  const [travelers, setTravelers] = useState(1);
  const [travelStyle, setTravelStyle] = useState('Adventure'); // Luxury, Budget, Adventure, Family, Romantic, Backpacking, Business
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Food', 'Culture']);
  const [transportation, setTransportation] = useState('Public Metro');
  const [hotelType, setHotelType] = useState('Boutique Hotel');
  const [notes, setNotes] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Connecting to Gemini AI...');
  const [error, setError] = useState('');

  const styles = ['Luxury', 'Budget', 'Adventure', 'Family', 'Romantic', 'Backpacking', 'Business'];
  const interestsList = ['Nature', 'Nightlife', 'Shopping', 'History', 'Culture', 'Adventure', 'Food'];
  const transports = ['Public Metro', 'Private Taxi', 'Rental Car', 'Walking Only', 'Bicycle'];
  const hotels = ['Boutique Hotel', 'Luxury Resort', 'Budget Hostel', 'Capsule Hotel', 'Business Suite', 'Vacation Rental'];

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleNext = () => {
    if (step === 1) {
      if (!destination.trim() || !country.trim()) {
        return setError('Destination and Country are required.');
      }
      if (!startDate || !endDate) {
        return setError('Dates are required.');
      }
      if (new Date(startDate) > new Date(endDate)) {
        return setError('Start date cannot be after end date.');
      }
    }
    setError('');
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(prev => prev - 1);
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setError('');
    
    // Rotating loading messages to keep user engaged
    const messages = [
      'Orchestrating daily schedules with local logic...',
      'Selecting high-rated local restaurants and cafes...',
      'Matching boutique hotels with your budget style...',
      'Compiling emergency numbers and packing guides...',
      'Calculating dynamic budget breakdowns...'
    ];
    let msgIndex = 0;
    const interval = setInterval(() => {
      if (msgIndex < messages.length) {
        setLoadingStatus(messages[msgIndex]);
        msgIndex++;
      }
    }, 2000);

    // Calculate days duration
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    const diffTime = Math.abs(eDate.getTime() - sDate.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': user.id
        },
        body: JSON.stringify({
          destination,
          country,
          startDate,
          endDate,
          budgetLimit,
          currency,
          days,
          travelers,
          travelStyle,
          interests: selectedInterests,
          transportation,
          hotelType,
          notes
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI generation failed');
      }

      clearInterval(interval);
      onTripGenerated(data.trip);
    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || 'AI itinerary generation failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen relative">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white p-6">
          <div className="space-y-6 text-center max-w-sm">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 border-4 border-t-blue-500 border-r-teal-400 border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              <Compass className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-white animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black tracking-tight bg-linear-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">
                Generating Custom Travel Plan
              </h3>
              <p className="text-xs text-slate-400 font-medium animate-pulse">
                {loadingStatus}
              </p>
            </div>
            <p className="text-[10px] text-slate-500 italic">
              This will take approximately 10-15 seconds. Our elite concierge AI is connecting with official local directories.
            </p>
          </div>
        </div>
      )}

      {/* Step Header */}
      <div className="mb-8 flex items-center justify-between">
        <button
          onClick={step === 1 ? onCancel : handleBack}
          className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full uppercase tracking-wider">
          Step {step} of 3
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            Plan New Trip <Sparkles className="w-5 h-5 text-orange-400" />
          </h2>
          <p className="text-xs text-slate-400">Describe your parameters. Leave the logistics to our AI agent.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-xs font-medium">
            {error}
          </div>
        )}

        {/* STEP 1: Basic Location & Dates */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Destination City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Kyoto, Bali, Paris"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Japan, France"
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Travelers</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Budget Limit ({currency})</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="200"
                  max="10000"
                  step="100"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(Number(e.target.value))}
                  className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-xs font-black bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg border border-blue-100/50 dark:border-blue-800">
                  {budgetLimit} {currency}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Styles & Interests */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Travel Vibe / Style</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {styles.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setTravelStyle(style)}
                    className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all ${
                      travelStyle === style
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/15'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Interests (Select Multiple)</label>
              <div className="flex flex-wrap gap-2">
                {interestsList.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                        isSelected
                          ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{interest}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Lodging, Transport & Notes */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Preferred Hotel Style</label>
                <div className="relative">
                  <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={hotelType}
                    onChange={(e) => setHotelType(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden"
                  >
                    {hotels.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Local Transport</label>
                <div className="relative">
                  <Train className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={transportation}
                    onChange={(e) => setTransportation(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden"
                  >
                    {transports.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Special Requests / Additional Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Vegetarian dining only, no strenuous hiking, must include art museum tickets..."
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* Form Controls */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          {step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all"
            >
              Previous
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              className="px-6 py-2.5 bg-linear-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-orange-300" />
              <span>Generate AI Itinerary</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
