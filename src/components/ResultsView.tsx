import React, { useState } from 'react';
import { ArrowRight, Check, LifeBuoy, Plus, RotateCcw, X } from 'lucide-react';
import { AREA_KNOWLEDGE } from '../data/supportContent';
import { GOAL_LABELS } from '../data/assessmentQuestions';
import {
  AgeGroup,
  AssessmentInterpretation,
  GoalId,
  InterpretedArea,
  SupportAreaId,
} from '../types/wellness';
import { buildAreaCard } from '../utils/assessmentEngine';

interface ResultsViewProps {
  interpretation: AssessmentInterpretation;
  activeAreas: SupportAreaId[];
  selectedGoals: GoalId[];
  personalNote: string;
  ageGroup: AgeGroup;
  onUpdateAreas: (nextAreas: SupportAreaId[]) => void;
  onUpdateGoals: (nextGoals: GoalId[]) => void;
  onUpdateNote: (note: string) => void;
  onConfirmAndBuildPlan: () => void;
  onRetakeAssessment: () => void;
  onOpenCrisisSupport: () => void;
}

const ALL_AREA_IDS: SupportAreaId[] = [
  'attention',
  'anxiety',
  'ocd_patterns',
  'low_mood',
  'self_esteem',
  'stress_burnout',
  'sleep',
  'relationships',
  'life_uncertainty',
  'thriving_growth',
];

export const ResultsView: React.FC<ResultsViewProps> = ({
  interpretation,
  activeAreas,
  selectedGoals,
  personalNote,
  ageGroup,
  onUpdateAreas,
  onUpdateGoals,
  onUpdateNote,
  onConfirmAndBuildPlan,
  onRetakeAssessment,
  onOpenCrisisSupport,
}) => {
  const [showAddArea, setShowAddArea] = useState(false);
  const [editingGoals, setEditingGoals] = useState(false);

  const displayedAreas: InterpretedArea[] = activeAreas.map((id) => {
    const found = interpretation.detectedAreas.find((d) => d.areaId === id);
    return found || buildAreaCard(id);
  });

  const availableToAdd = ALL_AREA_IDS.filter((id) => !activeAreas.includes(id));

  const removeArea = (id: SupportAreaId) => {
    onUpdateAreas(activeAreas.filter((a) => a !== id));
  };

  const addArea = (id: SupportAreaId) => {
    if (!activeAreas.includes(id)) {
      onUpdateAreas([...activeAreas, id]);
    }
    setShowAddArea(false);
  };

  const toggleGoal = (goalId: GoalId) => {
    if (selectedGoals.includes(goalId)) {
      onUpdateGoals(selectedGoals.filter((g) => g !== goalId));
    } else if (selectedGoals.length < 10) {
      onUpdateGoals([...selectedGoals, goalId]);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Explicit Non-Diagnostic Header Banner */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
          <span>Personal Assessment Summary · Educational Guidance Only (Not a Diagnosis)</span>
          <button
            type="button"
            onClick={onRetakeAssessment}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retake assessment</span>
          </button>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#172022] dark:text-[#EDF2F3] leading-tight text-balance">
          {interpretation.headline}
        </h1>

        <p className="text-base leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6] max-w-3xl">
          {interpretation.summary}
        </p>

        {interpretation.safeguardingAlert && (
          <div className="bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs leading-relaxed text-[#172022] dark:text-[#EDF2F3]">
              {ageGroup === 'teen'
                ? 'Because you noted heavy mood or feelings of hopelessness, we encourage sharing how you feel with a trusted adult, school counselor, or free support line in addition to trying gentle daily tools.'
                : 'Because you noted feelings of hopelessness or heavy daily strain, please consider connecting with a licensed professional or free support line alongside self-help steps.'}
            </p>
            <button
              type="button"
              onClick={onOpenCrisisSupport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16] whitespace-nowrap shrink-0"
            >
              <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Support Options</span>
            </button>
          </div>
        )}
      </section>

      {/* Adjust / Customize Focus Areas */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
              Your active support areas
            </h2>
            <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-1">
              You know your life best. Remove anything that does not fit or add something you forgot to mention.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddArea((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add a focus area</span>
          </button>
        </div>

        {showAddArea && availableToAdd.length > 0 && (
          <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0]">
              Select an area to include in your personal understanding and daily plan:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {availableToAdd.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => addArea(id)}
                  className="text-left px-3.5 py-2.5 rounded-xl border border-[#E2E8E5] dark:border-[#243035] hover:border-[#1F5E52] dark:hover:border-[#4DA693] transition-colors"
                >
                  <p className="text-sm font-medium text-[#172022] dark:text-[#EDF2F3]">
                    {AREA_KNOWLEDGE[id].title}
                  </p>
                  <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-0.5">
                    {AREA_KNOWLEDGE[id].cautiousSubtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {displayedAreas.length === 0 ? (
          <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
              No focus areas are currently selected. Add a focus area above or continue to build a general well-being maintenance plan.
            </p>
            <button
              type="button"
              onClick={() => addArea('thriving_growth')}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
            >
              Add Well-Being Maintenance &amp; Growth
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedAreas.map((area) => (
              <article
                key={area.areaId}
                className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8E5] dark:border-[#243035] pb-5">
                  <div className="space-y-1">
                    <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
                      {area.cautiousSubtitle} · Pattern level: {area.severityLevel}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                      {area.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArea(area.areaId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove area</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* 1. What you reported */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-[#4C5B5E] dark:text-[#9AAAB0]">
                      1. What you reported
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#172022] dark:text-[#EDF2F3]">
                      {area.whatYouReported.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 2. Patterns suggested */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-[#4C5B5E] dark:text-[#9AAAB0]">
                      2. What patterns this may suggest
                    </h4>
                    <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                      {area.patternsSuggested}
                    </p>
                  </div>

                  {/* 3. Everyday impact */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-[#4C5B5E] dark:text-[#9AAAB0]">
                      3. How it can affect everyday life
                    </h4>
                    <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                      {area.everydayImpact}
                    </p>
                  </div>

                  {/* 4. Self-help approaches */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-[#4C5B5E] dark:text-[#9AAAB0]">
                      4. Self-help approaches worth trying
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#172022] dark:text-[#EDF2F3]">
                      {area.selfHelpApproaches.map((approach, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {approach}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 5 & 6. Professional Care & Non-Diagnostic Boundary */}
                <div className="pt-4 border-t border-[#E2E8E5] dark:border-[#243035] space-y-2">
                  <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                    5. Relevant professional resources
                  </p>
                  <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                    {area.professionalResources}
                  </p>
                  <p className="text-xs text-[#6B7C7F] dark:text-[#86979C] pt-1">
                    {area.nonDiagnosticNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Personal Goals & Context Editor */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
              Your chosen goals &amp; personal notes
            </h2>
            <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
              These shape your 2–4 starting daily recommendations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingGoals((v) => !v)}
            className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] hover:underline"
          >
            {editingGoals ? 'Done editing goals' : 'Adjust goals'}
          </button>
        </div>

        {editingGoals ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.keys(GOAL_LABELS) as GoalId[]).map((gid) => {
              const active = selectedGoals.includes(gid);
              return (
                <button
                  key={gid}
                  type="button"
                  onClick={() => toggleGoal(gid)}
                  className={`px-3.5 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[#1F5E52] bg-[#ECF4F1] text-[#172022] dark:border-[#4DA693] dark:bg-[#152D28] dark:text-[#EDF2F3]'
                      : 'border-[#E2E8E5] dark:border-[#243035] text-[#4C5B5E] dark:text-[#A4B3B6]'
                  }`}
                >
                  <span>{GOAL_LABELS[gid]}</span>
                  {active && <Check className="w-4 h-4 text-[#1F5E52] dark:text-[#4DA693]" />}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-[#172022] dark:text-[#EDF2F3]">
            {selectedGoals.length > 0
              ? selectedGoals.map((g) => GOAL_LABELS[g]).join(' · ')
              : 'No specific goals selected yet — click "Adjust goals" to choose priorities.'}
          </p>
        )}

        <div className="space-y-2">
          <label
            htmlFor="results-personal-note"
            className="block text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0]"
          >
            Add or update anything you forgot to mention
          </label>
          <textarea
            id="results-personal-note"
            rows={2}
            maxLength={1200}
            value={personalNote}
            onChange={(e) => onUpdateNote(e.target.value)}
            placeholder="Optional context about your week, routine, or triggers..."
            className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3] focus:outline-none focus:border-[#1F5E52] dark:focus:border-[#4DA693]"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
            Your dashboard will start with 2–4 manageable daily actions that you can adjust anytime.
          </p>
          <button
            type="button"
            onClick={onConfirmAndBuildPlan}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] dark:hover:bg-[#5EB9A6] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open My Personalized Workspace</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </main>
  );
};
