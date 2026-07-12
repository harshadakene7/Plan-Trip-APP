import React, { useState } from 'react';
import { Compass, Sparkles, User as UserIcon, Shield, MapPin, Calendar, Mail, Heart, Check, Save } from 'lucide-react';
import { User, Trip } from '../types';

interface ProfilePageProps {
  user: User;
  onUpdateUser: (userData: Partial<User>) => void;
  onBack: () => void;
}

export default function ProfilePage({ user, onUpdateUser, onBack }: ProfilePageProps) {
  const [name, setName] = useState(user.name);
  const [email] = useState(user.email);
  const [vibe, setVibe] = useState('Backpacking');
  const [notification, setNotification] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSuccess(false);

    setTimeout(() => {
      onUpdateUser({
        name
      });
      setIsUpdating(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
      <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-950 dark:text-white">Profile Workspace</h2>
          <p className="text-xs text-slate-400">Manage your credentials, custom travel preferences, and visual dashboards.</p>
        </div>
        <button
          onClick={onBack}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Card: Account Card */}
        <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6 text-center space-y-4">
          <div className="relative w-24 h-24 mx-auto">
            <div className="w-full h-full bg-linear-to-tr from-blue-600 to-teal-400 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-lg">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="absolute bottom-1 right-1 p-1 bg-white dark:bg-slate-850 rounded-full border border-slate-150 shadow-xs text-blue-600">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white leading-tight">{name}</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">{user.role} Account</span>
            <p className="text-xs text-slate-500 mt-2">{email}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 space-y-2.5">
            <div className="flex justify-between">
              <span>Account Status</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Fully Active
              </span>
            </div>
            <div className="flex justify-between">
              <span>Registration Date</span>
              <span className="font-mono text-[11px] text-slate-800 dark:text-slate-300">
                {new Date(user.createdAt || Date.now()).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Right Card: Editable fields form */}
        <div className="md:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-150 dark:border-slate-800 pb-3">
            <h3 className="text-base font-extrabold text-slate-950 dark:text-white">Account Customization</h3>
            <p className="text-xs text-slate-400">Edit the details we use to compile customized itinerary prompts.</p>
          </div>

          {success && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-850 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-semibold text-center">
              Profile updated successfully!
            </div>
          )}

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Your Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Email (Read Only)</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-100 dark:bg-slate-950 opacity-60 text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl text-xs cursor-not-allowed focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Default Travel Style Selection</label>
              <select
                value={vibe}
                onChange={(e) => setVibe(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden"
              >
                <option value="Backpacking">Backpacking Explorer</option>
                <option value="Luxury">Luxury Fine-Dining</option>
                <option value="Adventure">Outdoor Extreme Adventure</option>
                <option value="Family">Relaxed Family Outing</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="notifications-opt"
                checked={notification}
                onChange={(e) => setNotification(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="notifications-opt" className="text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">
                Receive weekly weather warnings and local flight deals in your inbox
              </label>
            </div>

            <div className="pt-4 border-t border-slate-150 dark:border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                {isUpdating ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profiles</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
