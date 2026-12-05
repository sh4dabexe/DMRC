'use client';

import React from 'react';
import {
  Navigation,
  Map as MapIcon,
  CreditCard,
  Clock,
  Bookmark,
  Sparkles,
  Info,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { useTheme, ThemeMode } from './ThemeProvider';

interface SidebarProps {
  activeTab: 'planner' | 'map' | 'fares' | 'timings' | 'saved';
  setActiveTab: (tab: 'planner' | 'map' | 'fares' | 'timings' | 'saved') => void;
  savedTripsCount: number;
  onOpenAiAssistant?: () => void;
}

interface NavItem {
  id: 'planner' | 'map' | 'fares' | 'timings' | 'saved';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  savedTripsCount,
  onOpenAiAssistant
}) => {
  const { theme, setTheme } = useTheme();

  const navItems: NavItem[] = [
    { id: 'planner', label: 'Route Planner', icon: Navigation },
    { id: 'map', label: 'Interactive Map', icon: MapIcon },
    { id: 'fares', label: 'Fare Calculator', icon: CreditCard },
    { id: 'timings', label: 'First & Last Train', icon: Clock },
    { id: 'saved', label: 'Saved Trips', icon: Bookmark, badge: savedTripsCount > 0 ? savedTripsCount : null },
  ];

  const themeOptions: Array<{ mode: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { mode: 'light', label: 'Light', icon: Sun },
    { mode: 'dark', label: 'Dark', icon: Moon },
    { mode: 'system', label: 'Auto', icon: Monitor },
  ];

  return (
    <aside className="w-64 border-r border-[#E4E5E7] dark:border-zinc-800/90 bg-white dark:bg-[#111114] flex flex-col justify-between h-screen shrink-0 sticky top-0 hidden md:flex transition-colors duration-200">
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-[#E4E5E7] dark:border-zinc-800/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800/80 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src="/metroflow-logo.png"
                alt="MetroFlow Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-neutral-900 dark:text-zinc-50 tracking-tight">MetroFlow</span>
                <span className="text-[10px] uppercase font-semibold bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-zinc-300 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-zinc-700">
                  DMRC
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-zinc-400 font-medium">Every Route. Better Choices.</p>
            </div>
          </div>
        </div>

        {/* AI Assistant Quick Banner */}
        {onOpenAiAssistant && (
          <div className="px-3 pt-3">
            <button
              type="button"
              onClick={onOpenAiAssistant}
              className="w-full p-2.5 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/40 dark:to-indigo-950/40 hover:from-purple-100 hover:to-indigo-100 dark:hover:from-purple-900/50 dark:hover:to-indigo-900/50 border border-purple-200/80 dark:border-purple-800/50 flex items-center justify-between text-left transition-all duration-200 group hover:scale-[1.01] active:scale-[0.99]"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs hover-wobble">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-purple-950 dark:text-purple-200">AI Journey Helper</div>
                  <div className="text-[10px] text-purple-700 dark:text-purple-400 font-medium">Hinglish / Natural intent</div>
                </div>
              </div>
              <span className="text-xs text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-200 group-hover:translate-x-0.5 transition-all">→</span>
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-neutral-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-sm font-semibold'
                    : 'text-neutral-600 dark:text-zinc-400 hover:text-neutral-900 dark:hover:text-zinc-100 hover:bg-neutral-100 dark:hover:bg-zinc-800/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white dark:text-zinc-950' : 'text-neutral-500 dark:text-zinc-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 text-black dark:text-white'
                      : 'bg-neutral-200 dark:bg-zinc-800 text-neutral-800 dark:text-zinc-200'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info, Theme Switcher & Verification Status */}
      <div className="p-4 border-t border-[#E4E5E7] dark:border-zinc-800/90 bg-neutral-50/50 dark:bg-zinc-900/30 space-y-3">
        {/* Theme Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setTheme(opt.mode)}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                  active
                    ? 'bg-white dark:bg-zinc-800 text-neutral-900 dark:text-zinc-100 shadow-xs'
                    : 'text-neutral-500 dark:text-zinc-400 hover:text-neutral-800 dark:hover:text-zinc-200'
                }`}
                title={`Switch to ${opt.label} theme`}
              >
                <Icon className="w-3 h-3" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-3 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-zinc-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Network Operational</span>
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-zinc-400 mt-1">
            Official DMRC 2026 Fare Slabs & Pink Line Ring verified
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-neutral-400 dark:text-zinc-500 font-medium px-1">
          <span>v2026.10.2</span>
          <div className="flex items-center gap-1">
            <Info className="w-3 h-3" />
            <span>MetroFlow SaaS</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
