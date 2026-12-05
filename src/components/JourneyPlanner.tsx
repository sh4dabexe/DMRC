'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowUpDown,
  MapPin,
  Calendar,
  Check,
  X
} from 'lucide-react';
import { Station } from '@/engine/types';

interface JourneyPlannerProps {
  stations: Station[];
  onSearch: (fromId: string, toId: string, options: { isSunday: boolean; time: string }) => void;
  isLoading: boolean;
  initialFrom?: string;
  initialTo?: string;
}

export const JourneyPlanner: React.FC<JourneyPlannerProps> = ({
  stations,
  onSearch,
  isLoading,
  initialFrom = '',
  initialTo = ''
}) => {
  const [fromStation, setFromStation] = useState<Station | null>(null);
  const [toStation, setToStation] = useState<Station | null>(null);

  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');

  const [showFromMenu, setShowFromMenu] = useState(false);
  const [showToMenu, setShowToMenu] = useState(false);

  const [isSunday, setIsSunday] = useState(false);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const fromInputRef = useRef<HTMLInputElement>(null);
  const toInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stations.length > 0) {
      if (initialFrom) {
        const foundFrom = stations.find(s => s.id === initialFrom);
        if (foundFrom) {
          setFromStation(foundFrom);
          setFromQuery(foundFrom.name);
        }
      } else {
        setFromStation(null);
        setFromQuery('');
      }

      if (initialTo) {
        const foundTo = stations.find(s => s.id === initialTo);
        if (foundTo) {
          setToStation(foundTo);
          setToQuery(foundTo.name);
        }
      } else {
        setToStation(null);
        setToQuery('');
      }
    }
  }, [stations, initialFrom, initialTo]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(e.target as Node)) {
        setShowFromMenu(false);
      }
      if (toRef.current && !toRef.current.contains(e.target as Node)) {
        setShowToMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwap = () => {
    const prevFrom = fromStation;
    const prevFromQuery = fromQuery;
    setFromStation(toStation);
    setFromQuery(toQuery);
    setToStation(prevFrom);
    setToQuery(prevFromQuery);
  };

  const getCurrentHHMM = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const handleFindRoutes = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!fromStation || !toStation) return;
    onSearch(fromStation.id, toStation.id, { isSunday, time: getCurrentHHMM() });
  };

  const filteredFrom = fromQuery.trim()
    ? stations.filter(s =>
        s.name.toLowerCase().includes(fromQuery.toLowerCase()) ||
        s.aliases.some(a => a.includes(fromQuery.toLowerCase()))
      ).slice(0, 8)
    : stations.filter(s => s.lines.length > 1).slice(0, 8);

  const filteredTo = toQuery.trim()
    ? stations.filter(s =>
        s.name.toLowerCase().includes(toQuery.toLowerCase()) ||
        s.aliases.some(a => a.includes(toQuery.toLowerCase()))
      ).slice(0, 8)
    : stations.filter(s => s.lines.length > 1).slice(0, 8);

  const getLineColor = (line: string) => {
    switch (line) {
      case 'red': return '#E21836';
      case 'yellow': return '#FFC600';
      case 'blue': return '#0072CE';
      case 'blue-branch': return '#0091DA';
      case 'pink': return '#E55393';
      case 'violet': return '#7B2382';
      case 'magenta': return '#9A1F6E';
      case 'green': return '#009A44';
      case 'green-branch': return '#00A859';
      case 'airport': return '#FF7300';
      case 'aqua': return '#00B4D8';
      case 'rapid-metro': return '#8E24AA';
      default: return '#7D8387';
    }
  };

  return (
    <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E4E5E7] dark:border-zinc-800/90 p-5 shadow-sm transition-colors duration-200 animate-fade-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base text-neutral-900 dark:text-zinc-50">Plan Journey</h3>
          <p className="text-xs text-neutral-500 dark:text-zinc-400">Multi-route comparison with +10 station window</p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
          Fast Routing
        </span>
      </div>

      <form onSubmit={handleFindRoutes} className="space-y-4">
        {/* Stations Input Section with Swap */}
        <div className="relative space-y-2.5">
          {/* Departure Input */}
          <div ref={fromRef} className="relative">
            <label className="text-[11px] font-bold uppercase text-neutral-500 dark:text-zinc-400 tracking-wider mb-1 block">
              Departure Station
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-600 dark:text-emerald-400">
                <MapPin className="w-4 h-4" />
              </div>
              <input
                ref={fromInputRef}
                type="text"
                value={fromQuery}
                onChange={(e) => {
                  setFromQuery(e.target.value);
                  const matched = stations.find(s => s.name.toLowerCase() === e.target.value.toLowerCase().trim());
                  setFromStation(matched || null);
                  setShowFromMenu(true);
                }}
                onFocus={(e) => {
                  e.currentTarget.select();
                  setShowFromMenu(true);
                }}
                onClick={(e) => {
                  e.currentTarget.select();
                  setShowFromMenu(true);
                }}
                placeholder="Departure station (e.g. Welcome)"
                className="w-full pl-10 pr-9 py-2.5 bg-neutral-50 dark:bg-zinc-900/80 hover:bg-neutral-100/70 dark:hover:bg-zinc-900 focus:bg-white dark:focus:bg-zinc-950 text-sm font-semibold text-neutral-900 dark:text-zinc-100 placeholder:text-neutral-400 dark:placeholder:text-zinc-500 border border-neutral-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all"
              />
              {fromQuery && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFromQuery('');
                    setFromStation(null);
                    setShowFromMenu(true);
                    fromInputRef.current?.focus();
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700 dark:hover:text-zinc-200 transition-colors"
                  aria-label="Clear departure station"
                  title="Clear"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showFromMenu && filteredFrom.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto animate-fade-slide-up">
                {!fromQuery.trim() && (
                  <div className="px-3.5 py-1.5 bg-neutral-50 dark:bg-zinc-950/60 border-b border-neutral-100 dark:border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                    Suggested Interchange Hubs
                  </div>
                )}
                {filteredFrom.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setFromStation(st);
                      setFromQuery(st.name);
                      setShowFromMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-neutral-100 dark:hover:bg-zinc-800 flex items-center justify-between border-b border-neutral-100 dark:border-zinc-800/70 last:border-b-0 transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-zinc-100">{st.name}</span>
                      <span className="text-[10px] text-neutral-500 dark:text-zinc-400 ml-2 capitalize">({st.zone})</span>
                    </div>
                    <div className="flex gap-1">
                      {st.lines.map(line => (
                        <span key={line} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getLineColor(line) }} />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="absolute right-4 top-[52%] -translate-y-[50%] z-10">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap stations"
              className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-700 hover:border-neutral-400 dark:hover:border-zinc-500 shadow-sm flex items-center justify-center text-neutral-700 dark:text-zinc-200 hover:text-black dark:hover:text-white transition-all hover:scale-110 hover:rotate-180 active:scale-95 duration-200"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Input */}
          <div ref={toRef} className="relative">
            <label className="text-[11px] font-bold uppercase text-neutral-500 dark:text-zinc-400 tracking-wider mb-1 block">
              Destination Station
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-red-600 dark:text-red-400">
                <MapPin className="w-4 h-4" />
              </div>
              <input
                ref={toInputRef}
                type="text"
                value={toQuery}
                onChange={(e) => {
                  setToQuery(e.target.value);
                  const matched = stations.find(s => s.name.toLowerCase() === e.target.value.toLowerCase().trim());
                  setToStation(matched || null);
                  setShowToMenu(true);
                }}
                onFocus={(e) => {
                  e.currentTarget.select();
                  setShowToMenu(true);
                }}
                onClick={(e) => {
                  e.currentTarget.select();
                  setShowToMenu(true);
                }}
                placeholder="Destination station (e.g. Dwarka)"
                className="w-full pl-10 pr-9 py-2.5 bg-neutral-50 dark:bg-zinc-900/80 hover:bg-neutral-100/70 dark:hover:bg-zinc-900 focus:bg-white dark:focus:bg-zinc-950 text-sm font-semibold text-neutral-900 dark:text-zinc-100 placeholder:text-neutral-400 dark:placeholder:text-zinc-500 border border-neutral-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all"
              />
              {toQuery && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setToQuery('');
                    setToStation(null);
                    setShowToMenu(true);
                    toInputRef.current?.focus();
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700 dark:hover:text-zinc-200 transition-colors"
                  aria-label="Clear destination station"
                  title="Clear"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showToMenu && filteredTo.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto animate-fade-slide-up">
                {!toQuery.trim() && (
                  <div className="px-3.5 py-1.5 bg-neutral-50 dark:bg-zinc-950/60 border-b border-neutral-100 dark:border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                    Suggested Interchange Hubs
                  </div>
                )}
                {filteredTo.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setToStation(st);
                      setToQuery(st.name);
                      setShowToMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-neutral-100 dark:hover:bg-zinc-800 flex items-center justify-between border-b border-neutral-100 dark:border-zinc-800/70 last:border-b-0 transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-zinc-100">{st.name}</span>
                      <span className="text-[10px] text-neutral-500 dark:text-zinc-400 ml-2 capitalize">({st.zone})</span>
                    </div>
                    <div className="flex gap-1">
                      {st.lines.map(line => (
                        <span key={line} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getLineColor(line) }} />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Fare / Day Selection */}
        <button
          type="button"
          onClick={() => setIsSunday(!isSunday)}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all duration-200 ${
            isSunday
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200'
              : 'bg-neutral-50 dark:bg-zinc-900/80 border-neutral-200 dark:border-zinc-800 text-neutral-700 dark:text-zinc-300 hover:bg-neutral-100 dark:hover:bg-zinc-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-neutral-500 dark:text-zinc-400" />
            <span>{isSunday ? 'Sunday / National Holiday Special Fare' : 'Monday – Saturday Standard Fare'}</span>
          </div>
          {isSunday ? (
            <Check className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          ) : (
            <span className="text-[10px] text-neutral-400 dark:text-zinc-500 font-medium">Tap to toggle</span>
          )}
        </button>

        {/* Primary CTA Button */}
        <button
          type="submit"
          disabled={isLoading || !fromStation || !toStation || fromStation.id === toStation.id}
          className="w-full py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-black dark:hover:bg-white text-white dark:text-zinc-950 font-bold text-sm rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 dark:border-zinc-900/30 border-t-white dark:border-t-zinc-900 rounded-full animate-spin" />
          ) : (
            <>
              <span>Find Multi-Routes</span>
              <span className="text-xs font-normal opacity-80">→</span>
            </>
          )}
        </button>

        {fromStation && toStation && fromStation.id === toStation.id && (
          <p className="text-xs text-amber-600 dark:text-amber-400 text-center font-medium">
            Departure and destination stations are the same. Please choose different stations.
          </p>
        )}
      </form>
    </div>
  );
};
