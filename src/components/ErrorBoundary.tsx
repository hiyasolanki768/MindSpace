import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected issue interrupted this view.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Something unexpected interrupted your session. Your saved progress remains protected.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMsg =
          'We could not sync that update because your session permissions expired or need re-verification. Please refresh or sign in again.';
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F9F8] dark:bg-[#0E1416] p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-8">
            <h1 className="text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mb-3">
              Session paused safely
            </h1>
            <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6] mb-6">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] transition-colors"
            >
              Reload MindSpace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
