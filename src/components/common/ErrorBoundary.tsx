import React from 'react';
import { RotateCcw } from 'lucide-react';
import { SmemoriaBulbIcon } from '@/components/brand/BrandAssets';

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
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 flex max-w-lg flex-col items-center gap-4 rounded-3xl border border-[#ee4239]/30 bg-[var(--smemo-surface-elevated)] p-8 text-center shadow-sm">
          <SmemoriaBulbIcon className="h-12 w-12" color="#ee4239" />
          <h2 className="font-display text-xl uppercase text-[#ee4239]">
            E SE IL PROBLEMA FOSSI TU? (Scherzo, è un bug!)
          </h2>
          <p className="text-xs text-[var(--smemo-text-muted)]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Ricarica modulo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
