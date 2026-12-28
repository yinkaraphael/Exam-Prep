'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'Something went wrong.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed && parsed.error) {
        readable = `${parsed.error} (${parsed.operationType} on ${parsed.path || 'database'})`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6 bg-[#f4f7fc] dark:bg-[#0c1322]">
          <div className="max-w-md w-full bg-white dark:bg-[#121c30] rounded-3xl p-6 text-center shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
            <AlertTriangle className="w-8 h-8 text-[#b45309] dark:text-[#fcd34d] mx-auto mb-3" />
            <h1 className="font-display text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
              Unable to load this view
            </h1>
            <p className="mt-2 text-sm text-[#4b5d7a] dark:text-[#9db0ce] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                if (typeof window !== 'undefined') window.location.reload();
              }}
              className="mt-5 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
