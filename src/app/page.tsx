'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { JourneyPlanner } from '@/components/JourneyPlanner';
import { RouteCard } from '@/components/RouteCard';
import { RouteComparisonStrip } from '@/components/RouteComparisonStrip';
import { InteractiveMetroMap } from '@/components/InteractiveMetroMap';
import { FareCalculatorModal } from '@/components/FareCalculatorModal';
import { TimingsModal } from '@/components/TimingsModal';
import { SavedTripsModal } from '@/components/SavedTripsModal';
import { AiAssistantModal } from '@/components/AiAssistantModal';
import { Station, MetroRoute, RouteQueryResult } from '@/engine/types';
import { 
  Sparkles, 
  Map as MapIcon, 
  Navigation, 
  CreditCard, 
  Clock, 
  Bookmark, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Share2,
  Check,
  Info
} from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'planner' | 'map' | 'fares' | 'timings' | 'saved'>('planner');
  const [stations, setStations] = useState<Station[]>([]);
  const [queryResult, setQueryResult] = useState<RouteQueryResult | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-1');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [initialFrom, setInitialFrom] = useState('');
  const [initialTo, setInitialTo] = useState('');

  // Modals
  const [showFareModal, setShowFareModal] = useState(false);
  const [showTimingsModal, setShowTimingsModal] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  // Saved Trips in localStorage
  const [savedTrips, setSavedTrips] = useState<any[]>([]);

  // Load initial stations
  useEffect(() => {
    fetch('/api/stations')
      .then(res => res.json())
      .then(data => {
        if (data.stations) {
          setStations(data.stations);
          // Check query parameters for shareable links
          const params = new URLSearchParams(window.location.search);
          const urlFrom = params.get('from');
          const urlTo = params.get('to');
          const urlSun = params.get('isSunday') === 'true';
          const urlTime = params.get('time') || '10:00';
          if (urlFrom && urlTo) {
            setInitialFrom(urlFrom);
            setInitialTo(urlTo);
            handleSearch(urlFrom, urlTo, { isSunday: urlSun, time: urlTime });
          }
        }
      })
      .catch(err => {
        console.error("Failed to load stations:", err);
      });

    try {
      const stored = localStorage.getItem('metroflow_saved_trips');
      if (stored) {
        setSavedTrips(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Storage access failed:", e);
    }
  }, []);

  const handleSearch = async (fromId: string, toId: string, options: { isSunday: boolean; time: string }) => {
    setInitialFrom(fromId);
    setInitialTo(toId);
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // Update browser URL without reload
      const newUrl = `/?from=${encodeURIComponent(fromId)}&to=${encodeURIComponent(toId)}&isSunday=${options.isSunday}&time=${encodeURIComponent(options.time)}`;
      window.history.replaceState({}, '', newUrl);

      const url = `/api/routes?from=${encodeURIComponent(fromId)}&to=${encodeURIComponent(toId)}&isSunday=${options.isSunday}&time=${encodeURIComponent(options.time)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to calculate routes.');
        setQueryResult(null);
      } else {
        setQueryResult(data);
        if (data.routes && data.routes.length > 0) {
          setSelectedRouteId(data.routes[0].id);
        }
      }
    } catch (err: any) {
      setErrorMsg('Network error calculating route.');
      setQueryResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSaveTrip = (route: MetroRoute) => {
    if (!queryResult) return;
    const newTrip = {
      id: `${queryResult.from.id}-${queryResult.to.id}-${Date.now()}`,
      fromName: queryResult.from.name,
      toName: queryResult.to.name,
      fromId: queryResult.from.id,
      toId: queryResult.to.id,
      route,
      savedAt: new Date().toLocaleDateString()
    };
    const updated = [newTrip, ...savedTrips.filter(t => !(t.fromId === newTrip.fromId && t.toId === newTrip.toId))];
    setSavedTrips(updated);
    try {
      localStorage.setItem('metroflow_saved_trips', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleRemoveTrip = (id: string) => {
    const updated = savedTrips.filter(t => t.id !== id);
    setSavedTrips(updated);
    try {
      localStorage.setItem('metroflow_saved_trips', JSON.stringify(updated));
    } catch (e) {}
  };

  const selectedRoute = queryResult?.routes.find(r => r.id === selectedRouteId) || queryResult?.routes[0] || null;

  return (
    <div className="flex h-screen bg-[#F5F6F7] dark:bg-[#09090B] text-neutral-900 dark:text-zinc-50 overflow-hidden font-sans transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'fares') setShowFareModal(true);
          else if (tab === 'timings') setShowTimingsModal(true);
          else if (tab === 'saved') setShowSavedModal(true);
          else setActiveTab(tab);
        }}
        savedTripsCount={savedTrips.length}
        onOpenAiAssistant={() => setShowAiModal(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
        />

        {/* Content Workspace */}
        {activeTab === 'map' ? (
          <main className="flex-1 overflow-hidden p-3 md:p-5 pb-20 md:pb-5 flex flex-col min-w-0 h-[calc(100vh-68px)]">
            <InteractiveMetroMap
              stations={stations}
              selectedRoute={selectedRoute}
              isFullView={true}
              initialFromId={initialFrom}
              initialToId={initialTo}
              onSelectStation={(st, type) => {
                if (type === 'from') {
                  setInitialFrom(st.id);
                  if (initialTo) {
                    handleSearch(st.id, initialTo, { isSunday: false, time: '10:00' });
                  }
                } else {
                  setInitialTo(st.id);
                  if (initialFrom) {
                    handleSearch(initialFrom, st.id, { isSunday: false, time: '10:00' });
                  }
                }
              }}
              onPlanTrip={(fromId, toId) => {
                setInitialFrom(fromId);
                setInitialTo(toId);
                handleSearch(fromId, toId, { isSunday: false, time: '10:00' });
                setActiveTab('planner');
              }}
              onOpenPlanner={() => setActiveTab('planner')}
            />
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
            <div className="max-w-7xl mx-auto h-full flex flex-col gap-6">
              
              {/* Top Workspace Grid: Left Column Planner & Results / Right Column Interactive Map */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Column (Planner + Multi-Route Cards) - 7 cols */}
                <div className="lg:col-span-7 space-y-5">
                  <JourneyPlanner
                    stations={stations}
                    onSearch={handleSearch}
                    isLoading={isLoading}
                    initialFrom={initialFrom}
                    initialTo={initialTo}
                  />

                  {errorMsg && (
                    <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-2xl text-xs text-red-700 dark:text-red-300 font-semibold animate-fade-slide-up">
                      {errorMsg}
                    </div>
                  )}

                  {/* Loading Skeletons */}
                  {isLoading && (
                    <div className="space-y-3.5 animate-fade-slide-up">
                      <div className="h-20 rounded-2xl border border-[#E4E5E7] dark:border-zinc-800 bg-white dark:bg-[#111114] p-4 space-y-2.5">
                        <div className="h-4 w-48 rounded-md skeleton-shimmer" />
                        <div className="h-3 w-72 rounded-md skeleton-shimmer" />
                      </div>
                      {[0, 1].map((idx) => (
                        <div key={idx} className="h-48 rounded-2xl border border-[#E4E5E7] dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-4">
                          <div className="flex justify-between">
                            <div className="h-5 w-32 rounded-md skeleton-shimmer" />
                            <div className="h-7 w-28 rounded-lg skeleton-shimmer" />
                          </div>
                          <div className="h-16 w-full rounded-xl skeleton-shimmer" />
                          <div className="h-6 w-3/4 rounded-md skeleton-shimmer" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty State before search */}
                  {!queryResult && !isLoading && (
                    <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E4E5E7] dark:border-zinc-800/90 p-8 text-center shadow-xs space-y-3 animate-fade-slide-up">
                      <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-zinc-900 flex items-center justify-center mx-auto text-neutral-500 dark:text-zinc-400">
                        <Navigation className="w-6 h-6 text-neutral-600 dark:text-zinc-300" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-neutral-900 dark:text-zinc-100">Choose Departure & Destination</h4>
                        <p className="text-xs text-neutral-500 dark:text-zinc-400 max-w-sm mx-auto mt-1">
                          Select your departure and destination stations above to compare multi-route options, interchange hubs, and official DMRC fares.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Search Results Section */}
                  {queryResult && !isLoading && (
                    <div className="space-y-4 animate-fade-slide-up">
                      {/* Header info badge with Share Button */}
                      <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E4E5E7] dark:border-zinc-800/90 p-4 flex items-center justify-between shadow-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-neutral-900 dark:text-zinc-50">
                              {queryResult.from.name}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-neutral-400 dark:text-zinc-500" />
                            <span className="font-bold text-sm text-neutral-900 dark:text-zinc-50">
                              {queryResult.to.name}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-zinc-400 mt-0.5">
                            {queryResult.routes.length === 1 
                              ? 'Direct Route Found (0 Interchanges)' 
                              : `${queryResult.routes.length} Meaningful Routes (Baseline ${queryResult.minimumStations} stations, within +10 window)`
                            }
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={handleCopyLink}
                            className="px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-xs font-semibold text-neutral-700 dark:text-zinc-300 flex items-center gap-1.5 transition-all"
                            title="Share route link"
                          >
                            {copiedLink ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-emerald-700 dark:text-emerald-300">Link Copied!</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-3.5 h-3.5 text-neutral-500 dark:text-zinc-400" />
                                <span className="hidden sm:inline">Share</span>
                              </>
                            )}
                          </button>

                          <div className="text-right pl-2 border-l border-neutral-100 dark:border-zinc-800">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-zinc-500 block">
                              Shortest
                            </span>
                            <span className="text-sm font-extrabold text-neutral-900 dark:text-zinc-50">
                              {queryResult.minimumStations} stn
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Trade-off Comparison Strip */}
                      <RouteComparisonStrip
                        routes={queryResult.routes}
                        selectedRouteId={selectedRouteId}
                        onSelectRoute={setSelectedRouteId}
                      />

                      {/* Route Cards List */}
                      <div className="space-y-3.5">
                        {queryResult.routes.map((route, idx) => {
                          const isSaved = savedTrips.some(
                            t => t.fromId === queryResult.from.id && t.toId === queryResult.to.id
                          );
                          return (
                            <RouteCard
                              key={route.id}
                              route={route}
                              index={idx}
                              isSelected={route.id === selectedRouteId}
                              onSelect={() => setSelectedRouteId(route.id)}
                              onSave={handleSaveTrip}
                              isSaved={isSaved}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column (Interactive Metro Map + Status) - 5 cols */}
                <div className="lg:col-span-5 space-y-5 sticky top-4">
                  <div className="h-[460px] md:h-[580px] w-full">
                    <InteractiveMetroMap
                      stations={stations}
                      selectedRoute={selectedRoute}
                      isFullView={false}
                      initialFromId={initialFrom}
                      initialToId={initialTo}
                      onExpandFullMap={() => setActiveTab('map')}
                      onOpenPlanner={() => setActiveTab('planner')}
                      onPlanTrip={(fromId, toId) => {
                        setInitialFrom(fromId);
                        setInitialTo(toId);
                        handleSearch(fromId, toId, { isSunday: false, time: '10:00' });
                      }}
                      onSelectStation={(st, type) => {
                        if (type === 'from') {
                          setInitialFrom(st.id);
                          if (initialTo) {
                            handleSearch(st.id, initialTo, { isSunday: false, time: '10:00' });
                          }
                        } else {
                          setInitialTo(st.id);
                          if (initialFrom) {
                            handleSearch(initialFrom, st.id, { isSunday: false, time: '10:00' });
                          }
                        }
                      }}
                    />
                  </div>

                  {/* Quick Status and Tools Card */}
                  <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E4E5E7] dark:border-zinc-800/90 p-4.5 shadow-xs space-y-3 transition-colors duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-bold text-xs text-neutral-900 dark:text-zinc-100">DMRC Network Status</span>
                      </div>
                      <span className="text-[10px] text-neutral-400 dark:text-zinc-500 font-medium">Verified Operational</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => setShowFareModal(true)}
                        className="p-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900/70 hover:bg-neutral-100 dark:hover:bg-zinc-800 flex items-center gap-2 transition-all font-semibold text-neutral-800 dark:text-zinc-200 text-left hover:scale-[1.01] active:scale-[0.99]"
                      >
                        <CreditCard className="w-4 h-4 text-neutral-500 dark:text-zinc-400 shrink-0" />
                        <div>
                          <div>Fare Slab Calculator</div>
                          <div className="text-[10px] text-neutral-400 dark:text-zinc-500 font-normal">Token & Smart Card</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowTimingsModal(true)}
                        className="p-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900/70 hover:bg-neutral-100 dark:hover:bg-zinc-800 flex items-center gap-2 transition-all font-semibold text-neutral-800 dark:text-zinc-200 text-left hover:scale-[1.01] active:scale-[0.99]"
                      >
                        <Clock className="w-4 h-4 text-neutral-500 dark:text-zinc-400 shrink-0" />
                        <div>
                          <div>First & Last Metro</div>
                          <div className="text-[10px] text-neutral-400 dark:text-zinc-500 font-normal">Service windows</div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </main>
        )}

        {/* Mobile Bottom Navigation Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-[#111114]/95 backdrop-blur-md border-t border-neutral-200 dark:border-zinc-800 px-2 py-2 flex items-center justify-around z-40 transition-colors">
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              activeTab === 'planner' ? 'text-black dark:text-white font-bold' : 'text-neutral-500 dark:text-zinc-400'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>Planner</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              activeTab === 'map' ? 'text-black dark:text-white font-bold' : 'text-neutral-500 dark:text-zinc-400'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Map</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-semibold text-purple-700 dark:text-purple-400"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Helper</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFareModal(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-semibold text-neutral-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <CreditCard className="w-4 h-4" />
            <span>Fares</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTimingsModal(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-semibold text-neutral-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <Clock className="w-4 h-4" />
            <span>Timings</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSavedModal(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-semibold text-neutral-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <FareCalculatorModal
        isOpen={showFareModal}
        onClose={() => setShowFareModal(false)}
      />

      <TimingsModal
        isOpen={showTimingsModal}
        onClose={() => setShowTimingsModal(false)}
        stations={stations}
      />

      <SavedTripsModal
        isOpen={showSavedModal}
        onClose={() => setShowSavedModal(false)}
        savedTrips={savedTrips}
        onRemoveTrip={handleRemoveTrip}
        onLoadTrip={(fromId, toId) => handleSearch(fromId, toId, { isSunday: false, time: '10:00' })}
      />

      <AiAssistantModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        onApplyRoute={(fromId, toId) => handleSearch(fromId, toId, { isSunday: false, time: '10:00' })}
      />
    </div>
  );
}
