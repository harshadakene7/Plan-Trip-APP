import React, { useState } from 'react';
import { MapPin, Navigation, Coffee, Home, Compass, Utensils } from 'lucide-react';

interface MapPoint {
  id: string;
  name: string;
  type: 'hotel' | 'food' | 'sight';
  location: string;
  x: number; // percentage coordinate on SVG
  y: number;
}

interface MapMockProps {
  destination: string;
  points: MapPoint[];
}

export default function MapMock({ destination, points }: MapMockProps) {
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(points[0] || null);

  const getIcon = (type: string) => {
    switch (type) {
      case 'hotel':
        return <Home className="w-4 h-4 text-emerald-500" />;
      case 'food':
        return <Coffee className="w-4 h-4 text-orange-500" />;
      default:
        return <Compass className="w-4 h-4 text-blue-500" />;
    }
  };

  const getColorClass = (type: string) => {
    switch (type) {
      case 'hotel':
        return 'bg-emerald-100 text-emerald-600 border-emerald-300';
      case 'food':
        return 'bg-orange-100 text-orange-600 border-orange-300';
      default:
        return 'bg-blue-100 text-blue-600 border-blue-300';
    }
  };

  return (
    <div className="relative bg-slate-900/5 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800 rounded-2xl overflow-hidden h-96 flex flex-col md:flex-row">
      {/* Map Interactive Canvas */}
      <div className="relative flex-1 bg-slate-150 h-64 md:h-full overflow-hidden" style={{ minHeight: '280px' }}>
        {/* Abstract Map Background grid and lines */}
        <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950 opacity-90">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-40"></div>
          
          {/* Abstract roads / parks / rivers */}
          <svg className="absolute inset-0 w-full h-full opacity-40 dark:opacity-25" xmlns="http://www.w3.org/2000/svg">
            {/* River */}
            <path d="M-10,120 C150,130 300,50 450,180 C550,260 700,240 900,160" fill="none" stroke="#93c5fd" strokeWidth="24" strokeLinecap="round" />
            <path d="M-10,120 C150,130 300,50 450,180 C550,260 700,240 900,160" fill="none" stroke="#60a5fa" strokeWidth="8" strokeLinecap="round" />
            {/* Main Roads */}
            <line x1="0" y1="50" x2="800" y2="350" stroke="#cbd5e1" strokeWidth="12" />
            <line x1="0" y1="50" x2="800" y2="350" stroke="#f1f5f9" strokeWidth="6" />
            
            <line x1="200" y1="0" x2="250" y2="400" stroke="#cbd5e1" strokeWidth="10" />
            <line x1="200" y1="0" x2="250" y2="400" stroke="#f1f5f9" strokeWidth="4" />

            <path d="M 50,300 Q 300,280 600,80" fill="none" stroke="#cbd5e1" strokeWidth="8" />
            <path d="M 50,300 Q 300,280 600,80" fill="none" stroke="#f1f5f9" strokeWidth="3" />

            {/* Route connecting the travel points in order */}
            {points.length > 1 && (
              <path
                d={`M ${points.map(p => `${p.x}%,${p.y}%`).join(' L ')}`}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3"
                strokeDasharray="6,4"
              />
            )}
          </svg>
        </div>

        <div className="absolute top-4 left-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-md px-4 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Map Overlay</p>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{destination} Navigation</h4>
        </div>

        {/* Map Pins */}
        {points.map((point) => (
          <button
            key={point.id}
            onClick={() => setSelectedPoint(point)}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 z-10 p-1.5 rounded-full border-2 shadow-lg cursor-pointer ${getColorClass(point.type)} ${
              selectedPoint?.id === point.id
                ? 'scale-125 ring-4 ring-blue-500/30 dark:ring-blue-400/30 z-20'
                : 'hover:scale-110'
            }`}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          >
            {getIcon(point.type)}
          </button>
        ))}
      </div>

      {/* Selected Place Details panel */}
      <div className="w-full md:w-80 bg-white/90 dark:bg-slate-900/90 backdrop-blur p-5 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-250 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              selectedPoint?.type === 'hotel' ? 'bg-emerald-100 text-emerald-700' :
              selectedPoint?.type === 'food' ? 'bg-orange-100 text-orange-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {selectedPoint?.type}
            </span>
            <span className="text-xs text-slate-400">Interactive Location</span>
          </div>

          {selectedPoint ? (
            <>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1 leading-snug">
                {selectedPoint.name}
              </h4>
              <div className="flex gap-2 text-xs text-slate-500 dark:text-slate-400 mt-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{selectedPoint.location}</span>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400 italic">Select a map point to see details and directions.</p>
          )}
        </div>

        {selectedPoint && (
          <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                selectedPoint.name + ', ' + selectedPoint.location
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-sm transition-all duration-250"
            >
              <Navigation className="w-4 h-4" />
              <span>Open in Google Maps</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
