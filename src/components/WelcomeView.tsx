import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Sun, Moon, LifeBuoy, Compass } from 'lucide-react';
import { AgeGroup, ThemeMode } from '../types/wellness';

interface WelcomeViewProps {
  ageGroup: AgeGroup;
  onChangeAgeGroup: (age: AgeGroup) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  hasExistingAssessment: boolean;
  isSignedIn: boolean;
  onStartAssessment: () => void;
  onExploreWorkspace: () => void;
  onViewResults: () => void;
  onSignInGoogle: () => void;
  onOpenCrisisSupport: () => void;
  authBusy: boolean;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  ageGroup,
  onChangeAgeGroup,
  theme,
  onToggleTheme,
  hasExistingAssessment,
  isSignedIn,
  onStartAssessment,
  onExploreWorkspace,
  onViewResults,
  onSignInGoogle,
  onOpenCrisisSupport,
  authBusy,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      {/* Subtle utility bar below fold/header for theme & immediate help */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8E5] dark:border-[#243035]">
        <div className="flex items-center gap-2 text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
          <span>Guided Self-Help Workspace</span>
          <span aria-hidden="true">·</span>
          <span>Non-Diagnostic</span>
          <span aria-hidden="true">·</span>
          <span>{isSignedIn ? 'Private Cloud Sync Active' : 'Anonymous Local Mode'}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCrisisSupport}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] hover:underline whitespace-nowrap shrink-0"
          >
            <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Immediate Support</span>
          </button>
          <span aria-hidden="true" className="text-[#CBD5D1] dark:text-[#334247]">|</span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5B5E] dark:text-[#A4B3B6] hover:text-[#172022] dark:hover:text-[#EDF2F3] whitespace-nowrap shrink-0"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-2">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-wide text-[#1F5E52] dark:text-[#4DA693]">
              Personal Clarity · Practical Support · Real Privacy
            </p>
            <h1
              className="font-display font-semibold tracking-tight text-[#172022] dark:text-[#EDF2F3] leading-[1.12] text-balance"
              style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)' }}
            >
              Understand what you are carrying, and take realistic steps forward.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6] max-w-2xl">
              MindSpace helps you reflect on attention, worry, mood, sleep, and daily habits through a gentle guided assessment — turning unclear overwhelm into a calm, adaptable self-help plan.
            </p>
          </div>

          {/* Age-appropriate framing & consent */}
          <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  How would you like to tailor guidance?
                </h2>
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
                  Used only to adjust safeguarding notes and school/adult context. Never shared publicly.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-lg bg-[#EFF4F2] dark:bg-[#1C262A] shrink-0">
                {(
                  [
                    { id: 'adult', label: 'Adult (18+)' },
                    { id: 'teen', label: 'Teen (13–17)' },
                    { id: 'prefer_not_to_say', label: 'Unsure / Skip' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeAgeGroup(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      ageGroup === opt.id
                        ? 'bg-white dark:bg-[#151D20] text-[#172022] dark:text-[#EDF2F3] shadow-xs'
                        : 'text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {ageGroup === 'teen' && (
              <p className="text-xs leading-relaxed text-[#1F5E52] dark:text-[#4DA693] bg-[#ECF4F1] dark:bg-[#132925] rounded-lg px-4 py-3">
                Youth safeguard note: Self-help exercises can support everyday stress, focus, and sleep, and never replace talking with a trusted parent, guardian, school counselor, or doctor if things feel heavy.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartAssessment}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] dark:hover:bg-[#5EB9A6] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{hasExistingAssessment ? 'Retake Personal Assessment' : 'Begin Personal Assessment'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {hasExistingAssessment ? (
                <button
                  type="button"
                  onClick={onViewResults}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View My Results &amp; Plan</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onExploreWorkspace}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A] transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Explore Workspace First</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-5 flex">
          <div className="w-full rounded-2xl overflow-hidden border border-[#E2E8E5] dark:border-[#243035] bg-[#E8EFEA] dark:bg-[#192326] min-h-[280px] flex flex-col">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_harborwell_sanctuary_1796971285504.jpg"
                alt="Calm sunlit oak desk with an open journal, tea cup, and eucalyptus vase"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover min-h-[320px]"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center">
                <p className="font-display text-xl text-[#1F5E52] dark:text-[#4DA693]">
                  A quiet space to sort through your thoughts.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Privacy & Non-Diagnostic Clarity Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-2">
          <p className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
            01. Not a Medical Diagnosis
          </p>
          <h3 className="text-base font-semibold text-[#172022] dark:text-[#EDF2F3]">
            Educational clarity without labels
          </h3>
          <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
            Our assessment considers duration, frequency, and daily-life impact to highlight support areas — and tells you clearly when professional care is appropriate.
          </p>
        </div>

        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-2">
          <p className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
            02. Explore Anonymously or Sync
          </p>
          <h3 className="text-base font-semibold text-[#172022] dark:text-[#EDF2F3]">
            You control where your data lives
          </h3>
          <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
            Use MindSpace privately in your browser with zero login, or sign in with Google to save across devices. Export or permanently delete everything anytime.
          </p>
        </div>

        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-3">
          <p className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
            03. Private Cloud Workspace
          </p>
          <h3 className="text-base font-semibold text-[#172022] dark:text-[#EDF2F3]">
            {isSignedIn ? 'Account connected' : 'Optional private sign-in'}
          </h3>
          <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
            {isSignedIn
              ? 'Your assessment, check-ins, and reflections are isolated strictly to your verified account.'
              : 'Prefer cross-device access? Connect your account now or continue anonymously first.'}
          </p>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authBusy}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F5E52] dark:text-[#4DA693] hover:underline disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          )}
        </div>
      </section>

      {/* Journey overview */}
      <section className="border-t border-[#E2E8E5] dark:border-[#243035] pt-10">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
            How the journey works
          </h2>
          <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-2 leading-relaxed">
            Built around evidence-based self-help principles — never random quotes or engagement streaks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Guided Check-In',
              desc: 'One conversational question at a time across focus, worry, repetitive urges, mood, sleep, and goals — skip anything anytime.',
            },
            {
              step: '02',
              title: 'Clear Understanding',
              desc: 'See overlapping areas together, why patterns may be happening, and edit or remove any area yourself.',
            },
            {
              step: '03',
              title: '2–4 Focused Actions',
              desc: 'Start with a realistic daily plan explaining why each activity fits, how long it takes, and interactive guided tools.',
            },
            {
              step: '04',
              title: 'Review & Adapt',
              desc: 'Rate what genuinely helps, reflect weekly, and adjust your plan — plus talk with your optional AI companion.',
            },
          ].map((item) => (
            <div key={item.step} className="space-y-2">
              <p className="font-mono-tabular text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
                {item.step}
              </p>
              <h3 className="text-base font-semibold text-[#172022] dark:text-[#EDF2F3]">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
