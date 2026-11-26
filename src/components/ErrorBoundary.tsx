import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
  operationDetail?: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.operationType && parsed.error) {
        return {
          hasError: true,
          errorMessage: parsed.error,
          operationDetail: `Operation: ${parsed.operationType} · Collection: ${parsed.path || 'unknown'}`,
        };
      }
    } catch {
      // Standard error message
    }
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred inside NEXUS CRM.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[NEXUS ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5E7EB] rounded-xl p-8">
            <div className="flex items-center gap-3 text-[#080E1B] mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#FEF7E0] flex items-center justify-center text-[#B45309]">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#080E1B]">
                  Workspace Interrupted
                </h2>
                <p className="text-xs text-[#526075]">Social House Learning · NEXUS CRM</p>
              </div>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed mb-3">{this.state.errorMessage}</p>
            {this.state.operationDetail && (
              <p className="text-xs tabular-data text-[#526075] bg-[#F5F6F8] border border-[#E5E7EB] rounded-md px-3 py-2 mb-5">
                {this.state.operationDetail}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '', operationDetail: undefined });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#080E1B] text-white text-sm font-medium hover:bg-[#131D35] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
