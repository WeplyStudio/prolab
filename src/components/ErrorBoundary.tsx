import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'Terjadi gangguan saat memuat data.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `Akses data ditolak atau gagal (${parsed.operationType || 'operasi'}): ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('Prolab ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#0A0A0A] dark:border-white/25 p-8 space-y-5">
            <div className="font-mono text-xs text-neutral-500">
              PROLAB / SYSTEM NOTICE
            </div>
            <h1 className="text-2xl font-medium tracking-[-0.03em]">
              Terjadi kendala saat menyinkronkan sesi Anda
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium"
            >
              Muat Ulang Prolab
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
