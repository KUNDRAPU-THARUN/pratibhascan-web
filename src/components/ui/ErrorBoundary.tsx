import React from 'react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/brand/BrandMark';
import { reportHealthEvent } from '@/lib/healthMonitor';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  category: string | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, category: null };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    const event = reportHealthEvent('ReactErrorBoundary', error);
    this.setState({ category: event.category });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] px-4 text-white">
          <div className="max-w-md w-full rounded-2xl border border-[#334155] bg-[#111827] p-6 sm:p-8 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <BrandMark size="md" />
            </div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-white">Something went wrong</h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
              An unexpected error occurred ({this.state.category || 'application_bug'}). Your account data has not been modified.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => window.location.reload()}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white"
              >
                <RefreshCw className="h-4 w-4 mr-1.5" />
                Reload Application
              </Button>
              <a href="/" className="w-full">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
                >
                  Return Home
                </Button>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
