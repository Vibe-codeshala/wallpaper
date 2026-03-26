/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Calendar, Info, Sun, Moon, Palette } from 'lucide-react';

// Utility to get day of year
const getDayOfYear = (date: Date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date.getTime() - start.getTime()) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

const isLeapYear = (year: number) => {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
};

const THEMES = [
  { id: 'amber', color: '#fbbf24', label: 'Amber' },
  { id: 'emerald', color: '#10b981', label: 'Emerald' },
  { id: 'rose', color: '#f43f5e', label: 'Rose' },
  { id: 'azure', color: '#0ea5e9', label: 'Azure' },
  { id: 'violet', color: '#8b5cf6', label: 'Violet' },
  { id: 'slate', color: '#94a3b8', label: 'Slate' },
];

export default function App() {
  const [now, setNow] = useState(new Date());
  const [showInfo, setShowInfo] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark mode as it looks more cinematic
  const [activeTheme, setActiveTheme] = useState('amber');

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  const year = now.getFullYear();
  const totalDays = isLeapYear(year) ? 366 : 365;
  const currentDay = getDayOfYear(now);
  
  // Calculate progress of the current day (0 to 1)
  const secondsInDay = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dayProgress = secondsInDay / 86400;

  const yearProgress = ((currentDay - 1 + dayProgress) / totalDays) * 100;

  // Generate grid data
  const days = useMemo(() => {
    return Array.from({ length: totalDays }, (_, i) => i + 1);
  }, [totalDays]);

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center justify-center font-sans selection:bg-amber-200/30 transition-all duration-700`}>
      <div className={`bg-glow`} />

      {/* Header Info */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-12 left-12 flex flex-col gap-1"
      >
        <div className="flex items-center gap-3 text-[var(--accent-primary)] font-semibold uppercase tracking-[0.2em] text-[10px] font-mono">
          <Calendar size={12} />
          <span>Year {year}</span>
        </div>
        <h1 className="text-4xl font-light tracking-tighter text-[var(--text-primary)]">
          Day <span className="font-mono">{currentDay}</span>
          <span className="text-[var(--text-secondary)] text-2xl ml-2">/ {totalDays}</span>
        </h1>
      </motion.header>

      {/* Main Grid Container */}
      <main className="w-full max-w-6xl px-12 pt-32 pb-40 flex flex-col items-center justify-center">
        <div 
          className="grid gap-2 sm:gap-3 w-full"
          style={{ 
            gridTemplateColumns: 'repeat(auto-fill, minmax(14px, 1fr))',
          }}
        >
          {days.map((day) => {
            const isPast = day < currentDay;
            const isCurrent = day === currentDay;
            
            return (
              <div 
                key={day}
                className="relative aspect-square group"
                title={`Day ${day}`}
              >
                {/* The "Hole" */}
                <div className="absolute inset-0 rounded-full border border-[var(--text-primary)] opacity-20 bg-[var(--text-primary)] opacity-5" />
                
                {/* Completed Fill */}
                {isPast && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`absolute inset-0 rounded-full shadow-inner ${isDarkMode ? 'bg-black' : 'bg-[var(--day-filled)]'}`}
                  />
                )}

                {/* Current Day Progress */}
                {isCurrent && (
                  <div className="absolute inset-0 rounded-full overflow-hidden">
                    <motion.div 
                      className="absolute bottom-0 left-0 w-full bg-[var(--accent-primary)] shadow-[0_0_20px_var(--accent-primary)]"
                      style={{ height: `${dayProgress * 100}%` }}
                      transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                    />
                    <div className="absolute inset-0 rounded-full border border-[var(--accent-primary)] opacity-60 animate-pulse" />
                  </div>
                )}

                {/* Hover Effect */}
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 bg-[var(--text-primary)] opacity-20 transition-opacity duration-300" />
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer Stats - Fixed at bottom for visibility */}
      <footer className="fixed bottom-0 left-0 w-full px-12 py-10 flex flex-wrap items-end justify-between gap-8 bg-gradient-to-t from-[var(--bg-color)] via-[var(--bg-color)] to-transparent">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-primary)] opacity-60 font-bold">Year Progress</span>
          <div className="flex items-baseline gap-4">
            <span className="text-6xl font-light tracking-tighter text-[var(--text-primary)]">
              {yearProgress.toFixed(4)}%
            </span>
            <div className="h-2 w-64 bg-[var(--text-primary)] opacity-10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-[var(--accent-primary)] shadow-[0_0_10px_var(--accent-primary)]"
                initial={{ width: 0 }}
                animate={{ width: `${yearProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-10">
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-primary)] opacity-60 font-bold">Current Time</span>
            <div className="flex items-center gap-3 text-3xl font-mono text-[var(--text-primary)]">
              <Clock size={24} className="text-[var(--accent-primary)]" />
              {now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
          </div>
          
          <div className="flex gap-4 relative">
            <AnimatePresence>
              {showPalette && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="absolute bottom-full mb-6 right-0 bg-[var(--card-bg)] border border-[var(--text-primary)] opacity-20 p-4 rounded-3xl shadow-2xl flex gap-3"
                >
                  {THEMES.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTheme(t.id)}
                      className={`w-10 h-10 rounded-full transition-transform hover:scale-110 ${activeTheme === t.id ? 'ring-2 ring-offset-2 ring-[var(--accent-primary)]' : ''}`}
                      style={{ backgroundColor: t.color }}
                      title={t.label}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              onClick={() => setShowPalette(!showPalette)}
              className={`knob ${showPalette ? 'knob-active' : ''}`}
              title="Change Theme Color"
            >
              <Palette size={20} className={showPalette ? 'text-[var(--accent-primary)]' : ''} />
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="knob"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className="knob"
            >
              <Info size={20} />
            </button>
          </div>
        </div>
      </footer>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6"
            onClick={() => setShowInfo(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[var(--card-bg)] border border-[var(--text-primary)] opacity-10 p-10 rounded-[40px] max-w-md w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-3xl font-light mb-6 text-[var(--accent-primary)]">Chronos Wallpaper</h2>
              <p className="text-[var(--text-primary)] leading-relaxed mb-8 font-light text-lg">
                A minimalist visualization of your time. Each circle represents one day of the year. 
                As the day passes, the current circle fills with light. Once completed, it turns solid, 
                receding into the background.
              </p>
              <div className="space-y-5 text-sm font-mono">
                <div className="flex items-center gap-4">
                  <div className="w-4 h-4 rounded-full bg-[var(--text-primary)] opacity-10 border border-[var(--text-primary)] opacity-20" />
                  <span className="text-[var(--text-secondary)]">Future Day</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-4 h-4 rounded-full bg-[var(--accent-primary)] shadow-[0_0_12px_var(--accent-primary)]" />
                  <span className="text-[var(--text-secondary)]">Current Day (Filling)</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`w-4 h-4 rounded-full border border-[var(--text-primary)] opacity-10 ${isDarkMode ? 'bg-black' : 'bg-[var(--day-filled)]'}`} />
                  <span className="text-[var(--text-secondary)]">Completed Day</span>
                </div>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="mt-10 w-full py-4 bg-[var(--accent-primary)] text-black rounded-2xl transition-all hover:scale-[1.02] font-bold shadow-lg shadow-[var(--accent-primary)]/20"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle corner label */}
      <div className="absolute bottom-12 right-12 text-[10px] font-mono text-[var(--text-secondary)] font-bold uppercase tracking-[0.3em] pointer-events-none">
        Full HD Live Visualization
      </div>
    </div>
  );
}
