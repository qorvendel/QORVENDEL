import { Component, type ErrorInfo, type ReactNode } from 'react';
import { QorvendelLogo } from '../brand/QorvendelLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('QORVENDEL runtime error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#060C18] px-6 text-center text-[#E5EBF2]">
          <QorvendelLogo tone="dark" size="lg" />
          <p
            className="mt-8 text-[11px] uppercase tracking-[0.24em] text-[#D4B87E]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Display Interrupted
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Something went wrong while rendering this view.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A8B6C8]">
            {this.state.errorMessage}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="rounded-[2px] bg-[#00D4FF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#040812] hover:bg-[#5BE3FF] cursor-pointer"
            >
              Return Home
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-[2px] border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#E5EBF2] hover:border-[#00D4FF]/60 cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
