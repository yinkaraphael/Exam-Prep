'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signInWithEmail,
  createAccountWithEmail,
  sendVerificationForUser,
  resetPasswordByEmail,
  logOut,
} from '@/lib/firebase';
import { isAllowedEmail } from '@/lib/authAccess';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAuthorized: boolean;
  emailVerified: boolean;
  authError: string | null;
  authMessage: string | null;
  signingIn: boolean;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  handleSignIn: () => Promise<void>;
  handleEmailSignIn: (email: string, password: string) => Promise<void>;
  handleEmailSignUp: (email: string, password: string) => Promise<void>;
  handlePasswordReset: (email: string) => Promise<void>;
  handleResendVerification: () => Promise<void>;
  handleRefreshUser: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  clearAuthError: () => void;
  clearAuthMessage: () => void;
}

const UNAUTHORIZED_MSG = 'This account is not authorized to access this workspace.';

function friendlyAuthError(err: unknown): string | null {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const rawMessage = err instanceof Error ? err.message : '';

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    rawMessage.includes('popup-closed-by-user')
  ) {
    return null;
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/password sign-in is not enabled yet in Firebase Console. Use Continue with Google, or enable Email/Password under Authentication → Sign-in method.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Incorrect email or password. If you have not set up a password account yet, switch to Create account.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account already exists with this email. Switch to Sign in or use Continue with Google.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This site domain is not authorized for sign-in yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  return 'Unable to complete sign-in. Please try again.';
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem('li-exam-prep-theme');
        if (saved === 'dark' || saved === 'light') {
          setThemeState(saved);
          document.documentElement.classList.toggle('dark', saved === 'dark');
        }
      } catch {
        // Ignore storage access errors
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser && !isAllowedEmail(nextUser.email)) {
        setUser(null);
        setIsEmailVerified(false);
        setAuthError(UNAUTHORIZED_MSG);
        setAuthMessage(null);
        setAuthReady(true);
        void logOut().catch(() => {
          // Ignore sign-out cleanup errors
        });
        return;
      }
      setUser(nextUser);
      setIsEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);
    });

    return () => {
      window.cancelAnimationFrame(raf);
      unsubscribe();
    };
  }, []);

  const setTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next === 'dark');
    }
    try {
      window.localStorage.setItem('li-exam-prep-theme', next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setAuthMessage(null);
    setSigningIn(true);
    try {
      const cred = await signInWithGoogle();
      if (!isAllowedEmail(cred.user.email)) {
        await logOut();
        setUser(null);
        setIsEmailVerified(false);
        setAuthError(UNAUTHORIZED_MSG);
      } else {
        setIsEmailVerified(Boolean(cred.user.emailVerified));
      }
    } catch (err) {
      const friendly = friendlyAuthError(err);
      if (friendly) setAuthError(friendly);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleEmailSignIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    setAuthMessage(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setAuthError('Please enter your email address.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return;
    }
    if (!isAllowedEmail(trimmed)) {
      setAuthError(UNAUTHORIZED_MSG);
      return;
    }

    setSigningIn(true);
    try {
      const cred = await signInWithEmail(trimmed, password);
      if (!isAllowedEmail(cred.user.email)) {
        await logOut();
        setUser(null);
        setIsEmailVerified(false);
        setAuthError(UNAUTHORIZED_MSG);
        return;
      }
      setIsEmailVerified(Boolean(cred.user.emailVerified));
      if (!cred.user.emailVerified) {
        setAuthMessage('Please verify your email address to unlock the workspace.');
      }
    } catch (err) {
      const friendly = friendlyAuthError(err);
      if (friendly) setAuthError(friendly);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleEmailSignUp = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    setAuthMessage(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setAuthError('Please enter your email address.');
      return;
    }
    if (!isAllowedEmail(trimmed)) {
      setAuthError(UNAUTHORIZED_MSG);
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }

    setSigningIn(true);
    try {
      const cred = await createAccountWithEmail(trimmed, password);
      if (!isAllowedEmail(cred.user.email)) {
        await logOut();
        setUser(null);
        setIsEmailVerified(false);
        setAuthError(UNAUTHORIZED_MSG);
        return;
      }
      setIsEmailVerified(Boolean(cred.user.emailVerified));
      try {
        await sendVerificationForUser(cred.user);
        setAuthMessage(
          'Account created. We sent a verification link to your email — open it, then return here and select "I\'ve verified — continue".'
        );
      } catch {
        setAuthMessage(
          'Account created. Tap "Resend verification link" to verify your email before entering the workspace.'
        );
      }
    } catch (err) {
      const friendly = friendlyAuthError(err);
      if (friendly) setAuthError(friendly);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handlePasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    setAuthMessage(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setAuthError('Enter your email address first to receive a password reset link.');
      return;
    }
    if (!isAllowedEmail(trimmed)) {
      setAuthMessage('If this email is registered for this workspace, a password reset link has been sent.');
      return;
    }

    setSigningIn(true);
    try {
      await resetPasswordByEmail(trimmed);
      setAuthMessage('Password reset link sent. Check your inbox and spam folder.');
    } catch (err) {
      const friendly = friendlyAuthError(err);
      if (friendly) setAuthError(friendly);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleResendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    setAuthError(null);
    setAuthMessage(null);
    setSigningIn(true);
    try {
      await sendVerificationForUser(auth.currentUser);
      setAuthMessage('Verification email sent. Check your inbox and spam folder.');
    } catch (err) {
      const friendly = friendlyAuthError(err);
      if (friendly) setAuthError(friendly);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleRefreshUser = useCallback(async () => {
    if (!auth.currentUser) return;
    setAuthError(null);
    setAuthMessage(null);
    setSigningIn(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const refreshed = auth.currentUser;
      const verified = Boolean(refreshed?.emailVerified);
      setIsEmailVerified(verified);
      if (refreshed && !verified) {
        setAuthMessage('Still waiting for email verification. Open the link in your inbox and try again.');
      }
    } catch {
      setAuthError('Could not refresh account status. Please try again.');
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    setAuthMessage(null);
    try {
      await logOut();
      setUser(null);
      setIsEmailVerified(false);
    } catch {
      setAuthError('Unable to sign out. Please try again.');
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearAuthMessage = useCallback(() => setAuthMessage(null), []);

  const isAuthorized = useMemo(
    () => Boolean(user && isAllowedEmail(user.email)),
    [user]
  );
  const emailVerified = isEmailVerified;

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAuthorized,
        emailVerified,
        authError,
        authMessage,
        signingIn,
        theme,
        setTheme,
        toggleTheme,
        handleSignIn,
        handleEmailSignIn,
        handleEmailSignUp,
        handlePasswordReset,
        handleResendVerification,
        handleRefreshUser,
        handleSignOut,
        clearAuthError,
        clearAuthMessage,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
