import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { AREA_KNOWLEDGE, LEARNING_ARTICLES } from '../data/supportContent';
import { SupportAreaId } from '../types/wellness';

interface LearningLibraryViewProps {
  activeAreas: SupportAreaId[];
  activeStrategyIds: string[];
  onAddStrategyToPlan: (strategyId: string) => void;
}

export const LearningLibraryView: React.FC<LearningLibraryViewProps> = ({
  activeAreas,
  activeStrategyIds,
  onAddStrategyToPlan,
}) => {
  const [filter, setFilter] = useState<'recommended' | 'all'>(
    activeAreas.length > 0 ? 'recommended' : 'all'
  );
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  const visibleArticles =
    filter === 'recommended' && activeAreas.length > 0
      ? LEARNING_ARTICLES.filter((a) => activeAreas.includes(a.areaId))
      : LEARNING_ARTICLES;

  const articlesToShow = visibleArticles.length > 0 ? visibleArticles : LEARNING_ARTICLES;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
            Evidence-Informed Education · Clear Care Boundaries
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#172022] dark:text-[#EDF2F3] text-balance">
            Understand the patterns behind what you feel
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
            Practical psychoeducation grounded in cognitive behavioral therapy, executive functioning research, ERP principles, and sleep science — without clinical jargon or empty slogans.
          </p>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#EFF4F2] dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] self-start">
            <button
              type="button"
              onClick={() => setFilter('recommended')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === 'recommended'
                  ? 'bg-white dark:bg-[#1E2A2E] text-[#172022] dark:text-[#EDF2F3] shadow-xs'
                  : 'text-[#4C5B5E] dark:text-[#9AAAB0]'
              }`}
            >
              Matched to my areas
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-white dark:bg-[#1E2A2E] text-[#172022] dark:text-[#EDF2F3] shadow-xs'
                  : 'text-[#4C5B5E] dark:text-[#9AAAB0]'
              }`}
            >
              All guides ({LEARNING_ARTICLES.length})
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E2E8E5] dark:border-[#243035] bg-[#E8EFEA] dark:bg-[#192326] min-h-[220px]">
          {!deskImgFailed ? (
            <img
              src="/src/assets/images/guide_attention_desk_1796971286628.jpg"
              alt="Clean wooden desk with notebook and brass pen in calm daylight"
              referrerPolicy="no-referrer"
              onError={() => setDeskImgFailed(true)}
              className="w-full h-full object-cover min-h-[220px]"
            />
          ) : (
            <div className="w-full h-full min-h-[220px] flex items-center justify-center p-6 text-center">
              <p className="font-display text-lg text-[#1F5E52] dark:text-[#4DA693]">
                Self-understanding before self-criticism.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Articles Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articlesToShow.map((article) => {
          const alreadyInPlan = activeStrategyIds.includes(article.suggestedStrategyId);
          return (
            <article
              key={article.id}
              className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                  {AREA_KNOWLEDGE[article.areaId]?.title} · {article.readTime}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  {article.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                  {article.summary}
                </p>

                <div className="space-y-1.5 pt-2">
                  <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                    Key understanding
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                    {article.keyUnderstanding.map((point, idx) => (
                      <li key={idx}>• {point}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] space-y-1">
                  <p className="text-xs font-semibold text-[#1F5E52] dark:text-[#4DA693]">
                    Practical shift to try
                  </p>
                  <p className="text-xs leading-relaxed text-[#172022] dark:text-[#EDF2F3]">
                    {article.practicalShift}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-[#6B7C7F] dark:text-[#86979C]">
                  Professional care boundary: {article.careBoundary}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E2E8E5] dark:border-[#243035]">
                <button
                  type="button"
                  disabled={alreadyInPlan}
                  onClick={() => onAddStrategyToPlan(article.suggestedStrategyId)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                    alreadyInPlan
                      ? 'bg-[#ECF4F1] text-[#1F5E52] dark:bg-[#152D28] dark:text-[#4DA693]'
                      : 'bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16]'
                  }`}
                >
                  {alreadyInPlan ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Already in your daily plan</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add linked practice to daily plan</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};
