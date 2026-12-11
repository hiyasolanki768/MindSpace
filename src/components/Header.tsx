import React from 'react';

export type AppView =
  | 'welcome'
  | 'assessment'
  | 'results'
  | 'dashboard'
  | 'exercises'
  | 'learn'
  | 'companion'
  | 'privacy';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  displayName: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  isSignedIn,
  displayName,
}) => {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'assessment', label: 'Assessment' },
    { id: 'dashboard', label: 'Workspace' },
    { id: 'exercises', label: 'Exercises' },
    { id: 'learn', label: 'Learn' },
    { id: 'companion', label: 'Companion' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#F7F9F8]/90 dark:bg-[#0E1416]/90 backdrop-blur-md border-b border-[#E2E8E5] dark:border-[#243035]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="font-display text-xl font-semibold tracking-tight text-[#172022] dark:text-[#EDF2F3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F5E52]"
        >
          MindSpace
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              currentView === item.id ||
              (item.id === 'assessment' && currentView === 'results');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F5E52] ${
                  isActive
                    ? 'border-[#1F5E52] text-[#172022] dark:border-[#4DA693] dark:text-[#EDF2F3]'
                    : 'border-transparent text-[#4C5B5E] hover:text-[#172022] dark:text-[#9AAAB0] dark:hover:text-[#EDF2F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] dark:hover:bg-[#5EB9A6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F5E52]"
          >
            {isSignedIn ? `Account · ${displayName.split(' ')[0]}` : 'Privacy & Account'}
          </button>
        </div>
      </div>

      {/* Mobile compact secondary strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto px-4 py-2 border-t border-[#E2E8E5] dark:border-[#243035]"
      >
        {navItems.map((item) => {
          const isActive =
            currentView === item.id ||
            (item.id === 'assessment' && currentView === 'results');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 ${
                isActive
                  ? 'text-[#1F5E52] dark:text-[#4DA693] underline underline-offset-4'
                  : 'text-[#4C5B5E] dark:text-[#9AAAB0]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
