'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Chrome,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';

export function LoginView() {
  const {
    user,
    isAuthorized,
    emailVerified,
    authError,
    authMessage,
    signingIn,
    theme,
    toggleTheme,
    handleSignIn,
    handleEmailSignIn,
    handleResendVerification,
    handleRefreshUser,
    handleSignOut,
  } = useFirebase();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const needsVerification = Boolean(user && isAuthorized && !emailVerified);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleEmailSignIn(email, password);
  };

  return (
    <div className="min-h-dvh w-full bg-blue-depth flex flex-col items-center justify-center px-4 py-6 [@media(orientation:landscape)_and_(max-height:540px)]:py-3 pl-safe pr-safe pt-safe pb-safe relative">
      {/* Subtle icon-only theme switcher */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="fixed top-4 right-4 z-20 w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[400px] rounded-3xl bg-white dark:bg-[#121c30] text-[#0f1f3d] dark:text-[#edf2fc] px-7 py-8 sm:px-8 sm:py-9 [@media(orientation:landscape)_and_(max-height:540px)]:px-6 [@media(orientation:landscape)_and_(max-height:540px)]:py-5 shadow-[0_24px_64px_rgba(12,31,74,0.28)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
      >
        <div className="text-center space-y-1.5 mb-6 [@media(orientation:landscape)_and_(max-height:540px)]:mb-4">
          <h1 className="font-display text-2xl sm:text-[28px] [@media(orientation:landscape)_and_(max-height:540px)]:text-xl font-bold tracking-tight text-[#0f1f3d] dark:text-[#edf2fc] leading-tight">
            Welcome to LiPrep
          </h1>
          <p className="text-sm sm:text-[15px] text-[#4b5d7a] dark:text-[#9db0ce]">
            your private study workspace
          </p>
        </div>

        {needsVerification && user ? (
          <div className="space-y-3.5">
            {authError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#fdecec] dark:bg-[#33181a] px-4 py-3 flex items-start gap-2.5 text-sm text-[#c02626] dark:text-[#fca5a5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authMessage && (
              <div
                role="status"
                className="rounded-2xl bg-[#e8f0fe] dark:bg-[#172a4f] px-4 py-3 flex items-start gap-2.5 text-sm text-[#164eb5] dark:text-[#93c5fd]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authMessage}</span>
              </div>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={handleRefreshUser}
              className="w-full min-h-[46px] rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              I&apos;ve verified
            </button>

            <button
              type="button"
              disabled={signingIn}
              onClick={handleResendVerification}
              className="w-full min-h-[44px] rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] hover:bg-[#e8f0fe] dark:hover:bg-[#223458] text-[#1d5fd6] dark:text-[#93c5fd] text-sm font-semibold px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              <Mail className="w-4 h-4" />
              Resend link
            </button>

            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignOut}
              className="w-full min-h-[42px] rounded-xl text-[#4b5d7a] dark:text-[#9db0ce] hover:text-[#c02626] dark:hover:text-[#fca5a5] hover:bg-[#fdecec]/60 dark:hover:bg-[#33181a]/60 text-sm font-medium px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        ) : (
          <div className="space-y-4 [@media(orientation:landscape)_and_(max-height:540px)]:space-y-3">
            {authError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#fdecec] dark:bg-[#33181a] px-4 py-3 flex items-start gap-2.5 text-sm text-[#c02626] dark:text-[#fca5a5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authMessage && (
              <div
                role="status"
                className="rounded-2xl bg-[#e8f0fe] dark:bg-[#172a4f] px-4 py-3 flex items-start gap-2.5 text-sm text-[#164eb5] dark:text-[#93c5fd]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authMessage}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-3 [@media(orientation:landscape)_and_(max-height:540px)]:space-y-2.5"
              noValidate
            >
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748b] dark:text-[#8ea3c4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  aria-label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-sm text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#7a8ca8] dark:placeholder:text-[#6e82a3] focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748b] dark:text-[#8ea3c4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-sm text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#7a8ca8] dark:placeholder:text-[#6e82a3] focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#64748b] dark:text-[#8ea3c4] hover:text-[#1d5fd6] dark:hover:text-[#7ab0ff] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full min-h-[46px] rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign in
              </button>
            </form>

            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full min-h-[46px] rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] hover:bg-[#e8f0fe] dark:hover:bg-[#223458] text-[#0f1f3d] dark:text-[#edf2fc] text-sm font-semibold px-4 flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              <Chrome className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff]" />
              Continue with Google
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
