import { Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="w-screen h-screen bg-[#1b1410] text-[#24170f] flex items-center justify-center p-6">
          <div className="max-w-md w-full pixel-box p-6 space-y-3 text-center">
            <h1 className="font-display text-sm text-[#8f4a07]">
              Terjadi Kendala Memuat Game
            </h1>
            <p className="text-xs text-[#4a3323] font-medium break-words">
              {this.state.error.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="pixel-btn-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
