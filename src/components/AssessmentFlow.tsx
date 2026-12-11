import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LifeBuoy, SkipForward } from 'lucide-react';
import { ASSESSMENT_STEPS, AssessmentStep } from '../data/assessmentQuestions';
import { AgeGroup, AssessmentAnswers } from '../types/wellness';

interface AssessmentFlowProps {
  initialAnswers: AssessmentAnswers | null;
  ageGroup: AgeGroup;
  onComplete: (answers: AssessmentAnswers) => void;
  onCancelToDashboard: () => void;
  onOpenCrisisSupport: () => void;
}

export const AssessmentFlow: React.FC<AssessmentFlowProps> = ({
  initialAnswers,
  ageGroup,
  onComplete,
  onCancelToDashboard,
  onOpenCrisisSupport,
}) => {
  const [answers, setAnswers] = useState<AssessmentAnswers>(initialAnswers || {});
  const [cursorIndex, setCursorIndex] = useState<number>(0);

  const visibleSteps: AssessmentStep[] = useMemo(() => {
    return ASSESSMENT_STEPS.filter((step) => !step.condition || step.condition(answers));
  }, [answers]);

  const safeIndex = Math.min(cursorIndex, Math.max(0, visibleSteps.length - 1));
  const currentStep = visibleSteps[safeIndex];
  const progressPct = Math.round(((safeIndex + 1) / Math.max(1, visibleSteps.length)) * 100);

  const moodDistressFlag =
    Array.isArray(answers.moodItems) &&
    (answers.moodItems.includes('hopelessness') || answers.moodItems.includes('worthlessness'));

  const setFieldValue = (field: keyof AssessmentAnswers, value: unknown) => {
    setAnswers((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleMultiChoice = (
    field: keyof AssessmentAnswers,
    optionValue: string,
    exclusiveNone?: boolean
  ) => {
    const current = Array.isArray(answers[field]) ? ([...(answers[field] as string[])]) : [];
    if (exclusiveNone) {
      setFieldValue(field, current.includes('none') ? [] : ['none']);
      return;
    }
    const withoutNone = current.filter((v) => v !== 'none');
    if (withoutNone.includes(optionValue)) {
      setFieldValue(
        field,
        withoutNone.filter((v) => v !== optionValue)
      );
    } else {
      setFieldValue(field, [...withoutNone, optionValue]);
    }
  };

  const handleNext = () => {
    if (safeIndex + 1 >= visibleSteps.length) {
      onComplete(answers);
    } else {
      setCursorIndex(safeIndex + 1);
    }
  };

  const handleBack = () => {
    if (safeIndex > 0) {
      setCursorIndex(safeIndex - 1);
    }
  };

  const handleSkip = () => {
    if (safeIndex + 1 >= visibleSteps.length) {
      onComplete(answers);
    } else {
      setCursorIndex(safeIndex + 1);
    }
  };

  if (!currentStep) return null;

  const currentVal = answers[currentStep.field];

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Non-diagnostic reassurance strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
        <div>
          <span>Personal Reflection Assessment</span>
          <span aria-hidden="true"> · </span>
          <span>Not a medical diagnosis</span>
        </div>
        <button
          type="button"
          onClick={onCancelToDashboard}
          className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] hover:underline"
        >
          Save &amp; explore dashboard later
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#172022] dark:text-[#EDF2F3]">
            {currentStep.sectionCode}. {currentStep.sectionTitle}
          </span>
          <span className="font-mono-tabular text-[#4C5B5E] dark:text-[#9AAAB0]">
            Question {safeIndex + 1} of {visibleSteps.length} · {progressPct}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#E2E8E5] dark:bg-[#243035] overflow-hidden">
          <div
            className="h-full bg-[#1F5E52] dark:bg-[#4DA693] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Safeguarding pause if hopelessness/worthlessness reported */}
      {moodDistressFlag && (
        <div className="mb-6 bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#172022] dark:text-[#EDF2F3]">
              You do not have to carry heavy feelings alone.
            </p>
            <p className="text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
              {ageGroup === 'teen'
                ? 'If you feel overwhelmed or hopeless, consider talking with a trusted adult, school counselor, or free confidential support.'
                : 'If feelings of hopelessness become intense or unsafe, free confidential human support is available right away.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCrisisSupport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16] whitespace-nowrap shrink-0"
          >
            <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Support Resources</span>
          </button>
        </div>
      )}

      {/* Question Card */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-10 space-y-7">
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#172022] dark:text-[#EDF2F3] leading-snug text-balance">
            {currentStep.question}
          </h1>
          {currentStep.helperText && (
            <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
              {currentStep.helperText}
            </p>
          )}
        </div>

        {/* Single Choice */}
        {currentStep.type === 'single_choice' && currentStep.options && (
          <div className="space-y-2.5" role="radiogroup" aria-label={currentStep.question}>
            {currentStep.options.map((opt) => {
              const selected = currentVal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFieldValue(currentStep.field, opt.value)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    selected
                      ? 'border-[#1F5E52] bg-[#ECF4F1] text-[#172022] dark:border-[#4DA693] dark:bg-[#152D28] dark:text-[#EDF2F3]'
                      : 'border-[#E2E8E5] dark:border-[#243035] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#F7F9F8] dark:hover:bg-[#1B2428]'
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                        : 'border-[#CBD5D1] dark:border-[#3A4A4F]'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Multi Choice */}
        {currentStep.type === 'multi_choice' && currentStep.options && (
          <div className="space-y-2.5">
            {currentStep.options.map((opt) => {
              const arr = Array.isArray(currentVal) ? (currentVal as string[]) : [];
              const selected = arr.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    toggleMultiChoice(currentStep.field, opt.value, opt.exclusiveNone)
                  }
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    selected
                      ? 'border-[#1F5E52] bg-[#ECF4F1] text-[#172022] dark:border-[#4DA693] dark:bg-[#152D28] dark:text-[#EDF2F3]'
                      : 'border-[#E2E8E5] dark:border-[#243035] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#F7F9F8] dark:hover:bg-[#1B2428]'
                  }`}
                >
                  <span className={`text-sm ${opt.exclusiveNone ? 'font-semibold' : 'font-medium'}`}>
                    {opt.label}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                        : 'border-[#CBD5D1] dark:border-[#3A4A4F]'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scale */}
        {currentStep.type === 'scale' && currentStep.scaleLabels && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {Array.from(
                {
                  length:
                    currentStep.scaleLabels.maxVal - currentStep.scaleLabels.minVal + 1,
                },
                (_, idx) => currentStep.scaleLabels!.minVal + idx
              ).map((num) => {
                const selected = currentVal === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setFieldValue(currentStep.field, num)}
                    className={`py-4 rounded-xl border font-mono-tabular text-base font-semibold transition-colors ${
                      selected
                        ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                        : 'border-[#E2E8E5] dark:border-[#243035] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#F7F9F8] dark:hover:bg-[#1B2428]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
              <span>{currentStep.scaleLabels.min}</span>
              <span>{currentStep.scaleLabels.max}</span>
            </div>
          </div>
        )}

        {/* Optional Text + Uncertainty Checkbox */}
        {currentStep.type === 'text' && (
          <div className="space-y-4">
            <textarea
              rows={4}
              maxLength={1000}
              value={typeof currentVal === 'string' ? currentVal : ''}
              onChange={(e) => setFieldValue(currentStep.field, e.target.value)}
              placeholder={currentStep.placeholder}
              className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-3 text-sm text-[#172022] dark:text-[#EDF2F3] placeholder:text-[#7A8B8E] focus:outline-none focus:border-[#1F5E52] dark:focus:border-[#4DA693]"
            />
            <label className="flex items-start gap-3 text-sm text-[#4C5B5E] dark:text-[#A4B3B6] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(answers.uncertaintyFlag)}
                onChange={(e) => setFieldValue('uncertaintyFlag', e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5D1] text-[#1F5E52]"
              />
              <span>
                I am still unsure what is driving how I feel right now and want gentle pattern exploration.
              </span>
            </label>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="pt-4 border-t border-[#E2E8E5] dark:border-[#243035] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={safeIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-[#4C5B5E] dark:text-[#A4B3B6] hover:text-[#172022] dark:hover:text-[#EDF2F3] disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3]"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Skip question</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] dark:hover:bg-[#5EB9A6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {safeIndex + 1 >= visibleSteps.length ? 'See My Personal Understanding' : 'Continue'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
