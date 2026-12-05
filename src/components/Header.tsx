'use client';

import React, { useEffect, useState } from 'react';
import { Clock, ShieldCheck, Zap, Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface HeaderProps {
  activeTab: 'planner' | 'map' | 'fares' | 'timings' | 'saved';
  setActiveTab: (tab: 'planner' | 'map' | 'fares' | 'timings' | 'saved') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab }) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [isPeak, setIsPeak] = useState<boolean>(false);
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      const h = now.getHours();
      const peak = (h >= 8 && h < 12) || (h >= 17 && h < 21);
      setIsPeak(peak);
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-[#E4E5E7] dark:border-zinc-800/90 bg-white/90 dark:bg-[#111114]/90 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 py-3.5 flex items-center justify-between transition-colors duration-200">
      <div className="flex items-center gap-3">
        {/* Mobile Brand indicator */}
        <div className="md:hidden flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
            <img
              src="/metroflow-logo.png"
              alt="MetroFlow"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-bold text-sm text-neutral-900 dark:text-zinc-50 leading-none">MetroFlow</h1>
            <span className="text-[10px] text-neutral-500 dark:text-zinc-400 font-medium">Every Route. Better Choices.</span>
          </div>
        </div>

        <div className="hidden md:block">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50 tracking-tight">
            {activeTab === 'planner' && 'Delhi Metro Journey Planner'}
            {activeTab === 'map' && 'Interactive Network Map'}
            {activeTab === 'fares' && 'Official DMRC Fare Slabs'}
            {activeTab === 'timings' && 'First & Last Metro Services'}
            {activeTab === 'saved' && 'Saved Commute Routes'}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-zinc-400 font-medium">
            {activeTab === 'map'
              ? 'Explore 275+ stations, filter lines, search routes, or view the official DMRC schematic'
              : 'Every Route. Better Choices. — Least-station paths & interchange alternatives'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Peak/Off-peak Badge */}
        <div
          className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
            isPeak
              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
          }`}
        >
          {isPeak ? (
            <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>{isPeak ? 'Peak Hours Active' : 'Off-Peak Fare Eligible'}</span>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-full text-xs font-medium text-neutral-700 dark:text-zinc-300">
          <Clock className="w-3.5 h-3.5 text-neutral-500 dark:text-zinc-400" />
          <span>{timeStr || '10:00 AM'}</span>
        </div>

        {/* Visible Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={resolvedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-xl bg-neutral-100 dark:bg-zinc-900 hover:bg-neutral-200 dark:hover:bg-zinc-800 border border-neutral-200 dark:border-zinc-800 text-neutral-700 dark:text-zinc-200 transition-all hover:scale-105 active:scale-95"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-neutral-700" />
          )}
        </button>
      </div>
    </header>
  );
};
