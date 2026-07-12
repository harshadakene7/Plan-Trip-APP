import React from 'react';
import { Compass, Sparkles, MapPin, Shield, Calendar, ArrowRight, Star, Heart, Check, HelpCircle } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  const features = [
    {
      icon: <Sparkles className="w-5 h-5 text-blue-600" />,
      title: "AI-Powered Generation",
      desc: "Our customized model uses state-of-the-art reasoning to produce rich, balanced, michelin-grade travel guides instantly."
    },
    {
      icon: <Calendar className="w-5 h-5 text-teal-600" />,
      title: "Hour-by-Hour Planning",
      desc: "Get fully detailed daily schedules containing specific cafes, morning hikes, lunch dining, and evening attractions."
    },
    {
      icon: <Compass className="w-5 h-5 text-orange-600" />,
      title: "Weather & Packing Guides",
      desc: "Plan ahead with local forecasts and curated packing advice based directly on your selected interests and destination."
    },
    {
      icon: <Shield className="w-5 h-5 text-emerald-600" />,
      title: "Smarter Budget Calculators",
      desc: "Automatically estimate accommodation, food, activities, and transport expenses to stay within your limits."
    }
  ];

  const popularDestinations = [
    {
      name: "Tokyo, Japan",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80",
      vibe: "Tech & Ancient Tradition",
      tag: "Best Seller"
    },
    {
      name: "Paris, France",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
      vibe: "Romantic & Artistry",
      tag: "Top Rated"
    },
    {
      name: "Bali, Indonesia",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
      vibe: "Nature & Zen Spirituality",
      tag: "Trending"
    },
    {
      name: "Rome, Italy",
      image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80",
      vibe: "Epic History & Cuisine",
      tag: "Must Visit"
    }
  ];

  const testimonials = [
    {
      quote: "Plan Trip saved me at least 15 hours of planning for our trip to Kyoto. The specific restaurant suggestions matched our food preferences perfectly!",
      author: "Sarah Jenkins",
      role: "Solo Backpacker",
      rating: 5
    },
    {
      quote: "I was highly skeptical of AI travel plans, but this generated a beautiful romantic route through Paris. Sights were connected logically, which saved our feet.",
      author: "David Miller",
      role: "Family Traveler",
      rating: 5
    },
    {
      quote: "The interactive map and simple budget breakdowns kept us organized. This is an indispensable tool for anybody who loves travel but hates spreadsheets.",
      author: "Elena Rostova",
      role: "Weekend Explorer",
      rating: 5
    }
  ];

  const faqs = [
    {
      q: "How does the AI generate my travel itinerary?",
      a: "Plan Trip analyzes your budget, interests (like culture, food, or nightlife), dates, and traveler count, then consults our specialized server-side model. It automatically creates optimized routes, schedules, and matching hotel recommendations."
    },
    {
      q: "Are the suggested hotels and restaurants real places?",
      a: "Yes! The system generates genuine, highly rated establishments at your destination, with estimated pricing, descriptions, and booking references."
    },
    {
      q: "Can I save, edit, or share my generated trips?",
      a: "Absolutely! When you sign up for a free account, you can bookmark trips, modify notes/dates, duplicate existing plans, and export a clean PDF with map coordinates."
    },
    {
      q: "Is there any charge for generating itineraries?",
      a: "No, Plan Trip provides completely free AI planning as part of our core features."
    }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-40 border-b border-slate-200/50 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight bg-linear-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">Plan Trip</span>
              <span className="hidden sm:inline-block text-[10px] text-slate-400 font-medium block leading-none">Plan Smarter. Travel Better.</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onLogin}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all duration-300 transform active:scale-95"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative py-20 lg:py-32 overflow-hidden bg-linear-to-b from-blue-50/40 via-white to-slate-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Introducing Plan Trip v2.0
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-tight font-display">
              AI-Powered Travel <br />
              <span className="bg-linear-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">Plans in Seconds</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-350 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Skip the spreadsheets and headache. Enter your budget, style, and duration, and watch our expert digital concierge orchestrate full hour-by-hour custom itineraries.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <button
                onClick={onGetStarted}
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-blue-500/10 transition-all flex items-center justify-center gap-2 transform active:scale-95"
              >
                <span>Plan Your Next Adventure</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onLogin}
                className="px-6 py-3.5 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 font-bold text-sm rounded-xl border border-slate-200 dark:border-slate-800 transition-all flex items-center justify-center gap-1"
              >
                Sign In as Guest
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            {/* Visual Glassmorphic Widget Mock */}
            <div className="relative bg-white/70 dark:bg-slate-900/70 backdrop-blur border border-slate-200/60 dark:border-slate-800 p-6 rounded-3xl shadow-2xl space-y-4 max-w-sm mx-auto transform hover:rotate-2 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />
                  <div className="w-2.5 h-2.5 bg-yellow-500 rounded-full" />
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                </div>
                <span className="text-[10px] font-mono text-slate-400">concierge_engine.py</span>
              </div>
              <div className="bg-slate-950/5 dark:bg-slate-950/40 rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/50 space-y-3">
                <div className="flex gap-2 text-xs">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Destination Selected</p>
                    <p className="text-slate-400">Tokyo Shrines & Night Markets</p>
                  </div>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800" />
                <div className="flex gap-2 text-xs">
                  <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Budget Limit Allocated</p>
                    <p className="text-slate-400">$2,400 USD (Day Cost Locked)</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-blue-550 rounded-2xl text-white text-center shadow-lg shadow-blue-500/20 bg-linear-to-r from-blue-600 to-teal-500">
                <p className="text-xs font-bold flex items-center justify-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Generating Optimal Day-Wise Itinerary...
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features section */}
      <section className="py-20 bg-white dark:bg-slate-950 border-y border-slate-200/40 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Why Plan Trip?</h2>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white sm:text-4xl font-display">The Smartest Way To Explore The Globe</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
              Leave behind hours of browser tabs, outdated blog recommendations, and clunky maps. We do the heavy lifting in milliseconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div key={i} className="p-6 bg-slate-50 dark:bg-slate-900/60 border border-slate-150 dark:border-slate-850 hover:border-slate-250 dark:hover:border-slate-800 rounded-2xl transition-all hover:shadow-md">
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl inline-block shadow-sm mb-4">
                  {f.icon}
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">{f.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
            <div>
              <h2 className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">Curated Ideas</h2>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1 font-display">Ready-Made Popular Sights</h3>
            </div>
            <button
              onClick={onGetStarted}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 font-bold text-sm flex items-center gap-1.5 mt-3 md:mt-0 transition-colors"
            >
              <span>Explore full creator library</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularDestinations.map((d, i) => (
              <div key={i} className="group relative bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={d.image}
                    alt={d.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <span className="absolute top-3 right-3 bg-white/90 backdrop-blur dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {d.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h4 className="text-base font-bold text-slate-950 dark:text-white leading-tight">{d.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{d.vibe}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-slate-950 border-t border-slate-200/40 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">Reviews</h2>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white font-display">What Fellow Travelers Say</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 bg-slate-50 dark:bg-slate-900/50 border border-slate-250/20 dark:border-slate-850 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-500 mb-4">
                    {[...Array(t.rating)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-350 italic leading-relaxed">
                    "{t.quote}"
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.author}</h5>
                    <p className="text-[10px] text-slate-400">{t.role}</p>
                  </div>
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-12">
            <HelpCircle className="w-8 h-8 text-blue-600 mx-auto" />
            <h3 className="text-3xl font-black text-slate-900 dark:text-white font-display">Frequently Asked Questions</h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-2xl shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{faq.q}</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed ml-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900 text-white relative overflow-hidden bg-linear-to-r from-blue-700 to-teal-600">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight font-display">Ready to map out your dream itinerary?</h3>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto">
            Take minutes off your planning. Let AI draft the path while you pack the bags. Free, interactive, and beautifully visual.
          </p>
          <button
            onClick={onGetStarted}
            className="px-8 py-3.5 bg-white text-slate-900 font-extrabold text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2"
          >
            <span>Generate Your Trip Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-100 dark:bg-slate-950 border-t border-slate-200/50 dark:border-slate-900 py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-600" />
            <span className="font-extrabold text-slate-800 dark:text-slate-200">Plan Trip</span>
            <span className="text-[10px] text-slate-400">© 2026 Plan Trip Inc.</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-blue-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-500 transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-blue-500 transition-colors">Developer Portal</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
