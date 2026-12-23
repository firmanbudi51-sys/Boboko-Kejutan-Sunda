import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan tidak terduga.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] items-center justify-center p-6">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#6b451c] bg-[#fbf7ee] p-6 text-center shadow-xl">
            <h1 className="font-display text-2xl font-extrabold text-[#2b1d12]">
              Ups, ada kendala sebentar
            </h1>
            <p className="mt-2 text-sm text-[#5c3f24]">
              Permainan mengalami gangguan tak terduga. Muat ulang halaman untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[46px] w-full rounded-xl bg-[#c85527] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#8a3212]"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
