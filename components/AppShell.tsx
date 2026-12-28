'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  BookOpen,
  FileCheck2,
  TrendingUp,
  LogOut,
  Moon,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import type { ActiveTab } from '@/lib/types';
import { useFirebase } from './FirebaseProvider';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  hideChrome?: boolean;
  onPersistTheme?: (next: 'light' | 'dark') => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'schedule', label: 'Schedule', shortLabel: 'Schedule', icon: CalendarDays },
  { id: 'courses', label: 'Courses', shortLabel: 'Courses', icon: BookOpen },
  { id: 'mocks', label: 'Mock Exams', shortLabel: 'Mocks', icon: FileCheck2 },
  { id: 'progress', label: 'Progress', shortLabel: 'Progress', icon: TrendingUp },
];

export function AppShell({
  activeTab,
  onSelectTab,
  hideChrome = false,
  onPersistTheme,
  children,
}: AppShellProps) {
  const { user, signingIn, theme, setTheme, handleSignIn, handleSignOut } = useFirebase();
  const [accountOpen, setAccountOpen] = useState(false);

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'Account';

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (onPersistTheme) onPersistTheme(next);
  };

  if (hideChrome) {
    return (
      <div className="min-h-dvh bg-[#f4f7fc] dark:bg-[#0c1322] pl-safe pr-safe pb-safe">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f4f7fc] dark:bg-[#0c1322] text-[#0f1f3d] dark:text-[#edf2fc]">
      {/* Desktop Top Bar */}
      <header className="hidden md:flex sticky top-0 z-30 h-16 items-center justify-between gap-8 px-6 lg:px-10 bg-[#f4f7fc]/92 dark:bg-[#0c1322]/92 backdrop-blur-md">
        <button
          type="button"
          onClick={() => onSelectTab('schedule')}
          className="font-display text-xl font-bold tracking-tight text-[#1d5fd6] dark:text-[#7ab0ff] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] rounded-md"
        >
          Li&apos;s exam prep
        </button>

        <nav className="flex items-center gap-2" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                  active
                    ? 'bg-[#e8f0fe] dark:bg-[#172a4f] text-[#1d5fd6] dark:text-[#93c5fd]'
                    : 'text-[#4b5d7a] hover:text-[#0f1f3d] hover:bg-[#e8eef8]/60 dark:text-[#9db0ce] dark:hover:text-[#edf2fc] dark:hover:bg-[#1a2844]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="relative shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white dark:bg-[#121c30] text-sm font-semibold text-[#0f1f3d] dark:text-[#edf2fc] hover:bg-[#e8f0fe] dark:hover:bg-[#1a2844] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none"
              >
                <UserIcon className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff]" />
                <span className="max-w-[120px] truncate">{firstName}</span>
              </button>
              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setAccountOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-60 z-40 rounded-2xl bg-white dark:bg-[#121c30] shadow-lg p-3 space-y-1">
                    <div className="px-2.5 py-2 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844]">
                      <p className="text-sm font-semibold truncate">{user.displayName || 'Student'}</p>
                      <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleToggleTheme();
                        setAccountOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 min-h-[42px] px-2.5 rounded-xl text-sm hover:bg-[#eef3fb] dark:hover:bg-[#1a2844] transition-colors cursor-pointer"
                    >
                      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        handleSignOut();
                      }}
                      className="w-full flex items-center gap-2.5 min-h-[42px] px-2.5 rounded-xl text-sm text-[#c02626] dark:text-[#fca5a5] hover:bg-[#fdecec] dark:hover:bg-[#33181a] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e8f0fe] dark:hover:bg-[#1a2844] text-[#1d5fd6] dark:text-[#93c5fd] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none"
            >
              <UserIcon className="w-3.5 h-3.5" />
              {signingIn ? 'Connecting...' : 'Sync'}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Portrait Top Bar */}
      <header className="mobile-portrait-top md:hidden sticky top-0 z-30 h-13 pt-safe px-4 flex items-center justify-between gap-4 bg-[#f4f7fc]/92 dark:bg-[#0c1322]/92 backdrop-blur-md">
        <button
          type="button"
          onClick={() => onSelectTab('schedule')}
          className="font-display text-lg font-bold tracking-tight text-[#1d5fd6] dark:text-[#7ab0ff] whitespace-nowrap shrink-0"
        >
          Li&apos;s exam prep
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4b5d7a] dark:text-[#9db0ce]"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="min-h-[40px] px-2.5 flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#121c30] text-xs font-semibold text-[#1d5fd6] dark:text-[#93c5fd]"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span className="max-w-[72px] truncate">{firstName}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="min-h-[36px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] text-[#1d5fd6] dark:text-[#93c5fd] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {signingIn ? '...' : 'Sync'}
            </button>
          )}
        </div>

        {accountOpen && user && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setAccountOpen(false)} aria-hidden="true" />
            <div className="fixed right-3 top-14 z-40 w-60 rounded-2xl bg-white dark:bg-[#121c30] shadow-lg p-3 space-y-1">
              <div className="px-2.5 py-2 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844]">
                <p className="text-sm font-semibold truncate">{user.displayName || 'Student'}</p>
                <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] truncate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  handleSignOut();
                }}
                className="w-full flex items-center gap-2.5 min-h-[42px] px-2.5 rounded-xl text-sm text-[#c02626] dark:text-[#fca5a5]"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </>
        )}
      </header>

      {/* Mobile Landscape Left Rail */}
      <aside
        className="mobile-landscape-rail hidden fixed top-0 left-0 bottom-0 z-40 w-[64px] pl-safe flex-col items-center justify-between py-2.5 bg-white/95 dark:bg-[#121c30]/95 backdrop-blur-md shadow-[2px_0_12px_rgba(15,31,61,0.05)]"
        aria-label="Landscape navigation"
      >
        <button
          type="button"
          onClick={() => onSelectTab('schedule')}
          className="font-display text-sm font-bold text-[#1d5fd6] dark:text-[#7ab0ff] w-11 h-10 flex items-center justify-center rounded-xl"
          title="Li's exam prep"
        >
          Li
        </button>

        <nav className="flex flex-col items-center gap-1 w-full px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-colors ${
                  active
                    ? 'bg-[#e8f0fe] dark:bg-[#172a4f] text-[#1d5fd6] dark:text-[#93c5fd]'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-semibold leading-tight mt-0.5 whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-11 h-11 flex items-center justify-center rounded-xl text-[#4b5d7a] dark:text-[#9db0ce]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="w-11 h-11 flex items-center justify-center rounded-xl text-[#c02626] dark:text-[#fca5a5]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              aria-label="Sync with Google"
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] text-[#1d5fd6] dark:text-[#93c5fd]"
            >
              <UserIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="mobile-landscape-main-pad max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-4 md:pt-7 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Portrait Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="mobile-portrait-bottom md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/96 dark:bg-[#121c30]/96 backdrop-blur-md shadow-[0_-2px_12px_rgba(15,31,61,0.06)] pb-safe"
      >
        <div className="grid grid-cols-4 h-15 px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl my-1 transition-colors ${
                  active
                    ? 'text-[#1d5fd6] dark:text-[#7ab0ff]'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className={`text-[10px] mt-0.5 leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
