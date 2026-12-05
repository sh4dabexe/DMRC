'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  Bookmark,
  CreditCard,
  Info
} from 'lucide-react';
import { MetroRoute } from '@/engine/types';

interface RouteCardProps {
  route: MetroRoute;
  isSelected: boolean;
  onSelect: () => void;
  onSave?: (route: MetroRoute) => void;
  isSaved?: boolean;
  index?: number;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  onSelect,
  onSave,
  isSaved = false,
  index = 0
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getLabelBadgeStyle = (label: MetroRoute['label']) => {
    switch (label) {
      case 'Least Stations':
        return 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60';
      case 'Fewer Interchanges':
        return 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60';
      case 'Direct Route':
        return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60';
      case 'Fastest':
        return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60';
      default:
        return 'bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-zinc-300 border-neutral-200 dark:border-zinc-700';
    }
  };

  return (
    <div
      style={{ animationDelay: `${index * 60}ms` }}
      className={`rounded-2xl transition-all duration-200 border animate-fade-slide-up card-hover-shadow ${
        isSelected
          ? 'bg-white dark:bg-[#111114] border-neutral-900 dark:border-zinc-200 shadow-md ring-1 ring-neutral-900/10 dark:ring-white/15'
          : 'bg-white dark:bg-[#111114] border-[#E4E5E7] dark:border-zinc-800/90 hover:border-neutral-300 dark:hover:border-zinc-700 shadow-sm'
      }`}
    >
      {/* Card Header & Key Metrics */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-neutral-900 dark:text-zinc-50">
              Route {route.routeNumber}
            </span>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getLabelBadgeStyle(route.label)}`}>
              {route.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSave(route);
                }}
                title={isSaved ? 'Saved' : 'Save trip'}
                className={`p-1.5 rounded-lg border text-xs transition-all hover:scale-105 active:scale-95 ${
                  isSaved
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                    : 'bg-neutral-50 dark:bg-zinc-900 text-neutral-600 dark:text-zinc-400 border-neutral-200 dark:border-zinc-800 hover:bg-neutral-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
              </button>
            )}

            <button
              type="button"
              onClick={onSelect}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] ${
                isSelected
                  ? 'bg-neutral-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-zinc-200 hover:bg-neutral-200 dark:hover:bg-zinc-700'
              }`}
            >
              {isSelected ? 'Highlighted on Map' : 'Select Route'}
            </button>
          </div>
        </div>

        {/* 4 Primary Metrics Strip */}
        <div className="grid grid-cols-4 gap-2 bg-neutral-50/80 dark:bg-zinc-900/60 rounded-xl p-3 border border-neutral-100 dark:border-zinc-800/80 mb-3.5 text-center">
          <div>
            <div className="text-base sm:text-lg font-bold text-neutral-900 dark:text-zinc-50">{route.stationCount}</div>
            <div className="text-[10px] sm:text-[11px] font-medium text-neutral-500 dark:text-zinc-400 uppercase">Stations</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-neutral-900 dark:text-zinc-50">~{route.travel_time_min}</div>
            <div className="text-[10px] sm:text-[11px] font-medium text-neutral-500 dark:text-zinc-400 uppercase">Mins</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-neutral-900 dark:text-zinc-50">{route.interchangeCount}</div>
            <div className="text-[10px] sm:text-[11px] font-medium text-neutral-500 dark:text-zinc-400 uppercase">
              {route.interchangeCount === 1 ? 'Change' : 'Changes'}
            </div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-neutral-900 dark:text-zinc-50">₹{route.fare.tokenFare}</div>
            <div className="text-[10px] sm:text-[11px] font-medium text-emerald-700 dark:text-emerald-400 uppercase">
              (₹{route.fare.smartCardFare} Card)
            </div>
          </div>
        </div>

        {/* Line Flow Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {route.segments.map((seg, idx) => (
            <React.Fragment key={idx}>
              <div
                className="px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                style={{
                  backgroundColor: seg.lineColor,
                  color: seg.lineTextColor
                }}
              >
                <span>{seg.lineName}</span>
                <span className="text-[10px] opacity-90">({seg.stationCount} stn)</span>
              </div>
              {idx < route.segments.length - 1 && (
                <ArrowRight className="w-3 h-3 text-neutral-400 dark:text-zinc-500 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Why this route explanation pill */}
        <div className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-start gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-900 dark:text-blue-200 font-medium leading-relaxed">
            {route.whyThisRoute}
          </p>
        </div>

        {/* Interchange highlights if any */}
        {route.interchanges.length > 0 && (
          <div className="space-y-1 mb-2">
            <span className="text-[10px] font-bold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider">
              Interchange Hubs:
            </span>
            <div className="flex flex-wrap gap-2">
              {route.interchanges.map((inter, i) => (
                <div key={i} className="text-xs bg-neutral-100 dark:bg-zinc-900 text-neutral-800 dark:text-zinc-200 px-2 py-0.5 rounded-md font-medium border border-neutral-200 dark:border-zinc-800">
                  <span className="font-semibold text-neutral-900 dark:text-zinc-100">{inter.stationName}</span>
                  <span className="text-[10px] text-neutral-500 dark:text-zinc-400 ml-1.5">
                    ({inter.fromLineName} → {inter.toLineName})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expand / Collapse station list & fare breakdown */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-2 pt-2.5 border-t border-neutral-100 dark:border-zinc-800 flex items-center justify-between text-xs font-bold text-neutral-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
        >
          <span>{isExpanded ? 'Hide Details & Station Sequence' : `View Fare Breakdown & Stations (${route.stationCount})`}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Fare Breakdown + Station Sequence Timeline */}
      {isExpanded && (
        <div className="p-4 sm:p-5 bg-neutral-50/80 dark:bg-zinc-900/50 border-t border-neutral-200 dark:border-zinc-800 rounded-b-2xl space-y-4 animate-fade-slide-up">
          {/* Clear Fare Breakdown Card */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 dark:text-zinc-100">
                <CreditCard className="w-3.5 h-3.5 text-neutral-500 dark:text-zinc-400" />
                <span>DMRC Fare Breakdown</span>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-zinc-300">
                {route.fare.isSundayOrHoliday ? 'Sunday / Holiday Slab' : route.fare.isOffPeak ? 'Weekday Off-Peak' : 'Weekday Standard'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-zinc-950/60 border border-neutral-100 dark:border-zinc-800">
                <div className="text-[10px] uppercase font-semibold text-neutral-500 dark:text-zinc-400">Token / QR</div>
                <div className="text-sm font-bold text-neutral-900 dark:text-zinc-50 mt-0.5">₹{route.fare.tokenFare}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
                <div className="text-[10px] uppercase font-semibold text-emerald-700 dark:text-emerald-400">
                  Smart Card ({route.fare.discountAppliedPercent}% off)
                </div>
                <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
                  ₹{route.fare.smartCardFare}
                  {typeof route.fare.smartCardSavings === 'number' && route.fare.smartCardSavings > 0 && (
                    <span className="text-[10px] font-medium ml-1">(Save ₹{route.fare.smartCardSavings})</span>
                  )}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-zinc-950/60 border border-neutral-100 dark:border-zinc-800 col-span-2 sm:col-span-1">
                <div className="text-[10px] uppercase font-semibold text-neutral-500 dark:text-zinc-400">
                  Distance & Slab ({route.fare.fareDistanceKm ?? route.distance_km} km)
                </div>
                <div className="text-xs font-semibold text-neutral-800 dark:text-zinc-200 mt-0.5 truncate" title={route.fare.slabApplied}>
                  {route.fare.slabApplied}
                </div>
              </div>
            </div>

            {route.fare.fareRuleNote && (
              <div className="flex items-start gap-1.5 text-[11px] text-neutral-500 dark:text-zinc-400">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{route.fare.fareRuleNote} (Route distance: {route.distance_km} km)</span>
              </div>
            )}
          </div>

          {/* Station Sequence */}
          <div className="space-y-3">
            {route.segments.map((seg, segIdx) => (
              <div key={segIdx} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: seg.lineColor }}
                  />
                  <span className="font-bold text-xs text-neutral-900 dark:text-zinc-100">
                    {seg.lineName}
                  </span>
                  <span className="text-[10px] text-neutral-500 dark:text-zinc-400">
                    ({seg.distance_km} km, ~{seg.travel_time_min} mins)
                  </span>
                </div>

                {/* Vertical stations timeline */}
                <div
                  className="ml-1.5 pl-4 border-l-2 space-y-1.5 py-1"
                  style={{ borderColor: seg.lineColor }}
                >
                  {seg.stations.map((st, stIdx) => {
                    const isFirst = stIdx === 0;
                    const isLast = stIdx === seg.stations.length - 1;
                    const isInterchange = isLast && segIdx < route.segments.length - 1;

                    return (
                      <div key={st.id} className="flex items-center justify-between text-xs py-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isFirst || isLast
                              ? 'bg-neutral-900 dark:bg-zinc-100 ring-2 ring-neutral-400 dark:ring-zinc-600'
                              : 'bg-neutral-400 dark:bg-zinc-600'
                          }`} />
                          <span className={`${
                            isFirst || isLast
                              ? 'font-bold text-neutral-900 dark:text-zinc-100'
                              : 'text-neutral-600 dark:text-zinc-400 font-medium'
                          }`}>
                            {st.name}
                          </span>
                        </div>

                        {isInterchange && (
                          <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800/60">
                            Change Train Here
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
