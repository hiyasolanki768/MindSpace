import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  LifeBuoy,
  MessageSquare,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AREA_KNOWLEDGE, STRATEGIES } from '../data/supportContent';
import { GOAL_LABELS } from '../data/assessmentQuestions';
import {
  ActionPlanItem,
  ExerciseToolId,
  MoodCheckIn,
  PersonalGoal,
  SupportAreaId,
  UsefulnessRating,
  WeeklyReflection,
  WellnessReminder,
  WorkspaceState,
} from '../types/wellness';
import { todayDateKey } from '../services/persistence';

interface DashboardViewProps {
  workspace: WorkspaceState;
  onToggleActionDone: (itemId: string) => void;
  onRateAction: (itemId: string, rating: UsefulnessRating, note: string) => void;
  onToggleActionActive: (strategyId: string) => void;
  onAddCheckIn: (entry: Omit<MoodCheckIn, 'id' | 'ownerId' | 'dateKey'>) => void;
  onAddReflection: (entry: Omit<WeeklyReflection, 'id' | 'ownerId'>) => void;
  onAddGoal: (title: string, areaId: SupportAreaId, stepNote: string) => void;
  onUpdateGoalStatus: (goalId: string, status: PersonalGoal['status']) => void;
  onDeleteGoal: (goalId: string) => void;
  onAddReminder: (title: string, timeLabel: string, cadence: WellnessReminder['cadence']) => void;
  onToggleReminder: (reminderId: string) => void;
  onDeleteReminder: (reminderId: string) => void;
  onOpenExercise: (toolId: ExerciseToolId) => void;
  onNavigateAssessment: () => void;
  onNavigateResults: () => void;
  onNavigateLearn: () => void;
  onNavigateCompanion: () => void;
  onOpenCrisisSupport: () => void;
}

const USEFULNESS_OPTIONS: Array<{ value: UsefulnessRating; label: string }> = [
  { value: 'helped_a_lot', label: 'Helped a lot' },
  { value: 'somewhat_helpful', label: 'Somewhat helpful' },
  { value: 'not_right_for_me', label: 'Not right for me' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  workspace,
  onToggleActionDone,
  onRateAction,
  onToggleActionActive,
  onAddCheckIn,
  onAddReflection,
  onAddGoal,
  onUpdateGoalStatus,
  onDeleteGoal,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onOpenExercise,
  onNavigateAssessment,
  onNavigateResults,
  onNavigateLearn,
  onNavigateCompanion,
  onOpenCrisisSupport,
}) => {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [showPlanAdjuster, setShowPlanAdjuster] = useState(false);
  const [reflectionDrafts, setReflectionDrafts] = useState<Record<string, string>>({});

  // Check-in form state
  const [moodRating, setMoodRating] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [sleepQuality, setSleepQuality] = useState(3);
  const [moodLabel, setMoodLabel] = useState('Steady');
  const [checkInNote, setCheckInNote] = useState('');
  const [checkInSavedMsg, setCheckInSavedMsg] = useState(false);

  // Weekly reflection form
  const [showWeeklyForm, setShowWeeklyForm] = useState(false);
  const [whatHelped, setWhatHelped] = useState('');
  const [challengesNoticed, setChallengesNoticed] = useState('');
  const [planAdjustment, setPlanAdjustment] = useState('');
  const [overallShift, setOverallShift] =
    useState<WeeklyReflection['overallShift']>('steady');

  // Goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalArea, setGoalArea] = useState<SupportAreaId>(
    workspace.activeAreas[0] || 'thriving_growth'
  );
  const [goalStep, setGoalStep] = useState('');

  // Reminder form
  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('09:00');
  const [remCadence, setRemCadence] = useState<WellnessReminder['cadence']>('daily');

  const activeItems = useMemo(
    () => workspace.actionItems.filter((item) => item.active),
    [workspace.actionItems]
  );

  const completedTodayCount = activeItems.filter((i) => i.completedToday).length;
  const helpfulCount = activeItems.filter(
    (i) => i.usefulness === 'helped_a_lot' || i.usefulness === 'somewhat_helpful'
  ).length;
  const unhelpfulItems = activeItems.filter((i) => i.usefulness === 'not_right_for_me');

  const recentCheckIns = workspace.checkIns.slice(0, 7);

  const handleSaveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCheckIn({
      moodRating,
      stressLevel,
      energyLevel,
      sleepQuality,
      moodLabel,
      note: checkInNote.trim(),
    });
    setCheckInNote('');
    setCheckInSavedMsg(true);
    setTimeout(() => setCheckInSavedMsg(false), 3000);
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatHelped.trim() && !challengesNoticed.trim() && !planAdjustment.trim()) return;
    onAddReflection({
      weekLabel: `Week of ${todayDateKey()}`,
      whatHelped: whatHelped.trim(),
      challengesNoticed: challengesNoticed.trim(),
      planAdjustment: planAdjustment.trim(),
      overallShift,
    });
    setWhatHelped('');
    setChallengesNoticed('');
    setPlanAdjustment('');
    setShowWeeklyForm(false);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onAddGoal(goalTitle.trim(), goalArea, goalStep.trim());
    setGoalTitle('');
    setGoalStep('');
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    onAddReminder(remTitle.trim(), remTime, remCadence);
    setRemTitle('');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Workspace Top Overview */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2E8E5] dark:border-[#243035]">
        <div className="space-y-2">
          <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
            Personal Well-Being Workspace · Non-Diagnostic Self-Help
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
            Welcome back, {workspace.profile.displayName}
          </h1>
          <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
            {workspace.activeAreas.length > 0
              ? `Focusing gently on: ${workspace.activeAreas.map((id) => AREA_KNOWLEDGE[id]?.title).join(' · ')}`
              : 'Explore daily check-ins, evidence-based exercises, or take the personal assessment whenever you are ready.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {workspace.assessmentCompleted ? (
            <button
              type="button"
              onClick={onNavigateResults}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A] whitespace-nowrap shrink-0"
            >
              Review &amp; Edit Focus Areas
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigateAssessment}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16] whitespace-nowrap shrink-0"
            >
              Take Personal Assessment
            </button>
          )}
          <button
            type="button"
            onClick={onNavigateCompanion}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#ECF4F1] text-[#1F5E52] dark:bg-[#152D28] dark:text-[#4DA693] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open AI Companion</span>
          </button>
          <button
            type="button"
            onClick={onOpenCrisisSupport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3] whitespace-nowrap shrink-0"
          >
            <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Support</span>
          </button>
        </div>
      </section>

      {/* Meaningful Progress Metrics Row (No vanity scores or streaks) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5">
          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">Today’s active plan</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1">
            {completedTodayCount} / {activeItems.length}
          </p>
          <p className="text-xs text-[#6B7C7F] dark:text-[#86979C] mt-1">
            Keep between 2–4 items
          </p>
        </div>

        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5">
          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">Strategies rated helpful</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1">
            {helpfulCount}
          </p>
          <p className="text-xs text-[#6B7C7F] dark:text-[#86979C] mt-1">
            Guides plan adaptation
          </p>
        </div>

        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5">
          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">Logged check-ins</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1">
            {workspace.checkIns.length}
          </p>
          <p className="text-xs text-[#6B7C7F] dark:text-[#86979C] mt-1">
            Tracks mood &amp; energy shifts
          </p>
        </div>

        <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5">
          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">Active personal goals</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1">
            {workspace.goals.filter((g) => g.status !== 'paused').length}
          </p>
          <p className="text-xs text-[#6B7C7F] dark:text-[#86979C] mt-1">
            Values-aligned steps
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Daily Action Plan + Weekly Reflection */}
        <div className="lg:col-span-7 space-y-8">
          {/* Daily Personalized Action Plan */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  Your Daily Action Plan
                </h2>
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
                  Start small. Expand any card to see why it fits, how to do it, and rate if it helps.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPlanAdjuster((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showPlanAdjuster ? 'Close Adjuster' : 'Adjust Plan'}</span>
              </button>
            </div>

            {unhelpfulItems.length > 0 && (
              <div className="bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#172022] dark:text-[#EDF2F3]">
                  You marked {unhelpfulItems.length} item(s) as “Not right for me.” Click Adjust Plan to swap them for a better fit.
                </p>
                <button
                  type="button"
                  onClick={() => setShowPlanAdjuster(true)}
                  className="text-xs font-semibold text-[#1F5E52] dark:text-[#4DA693] hover:underline"
                >
                  Adapt now
                </button>
              </div>
            )}

            {showPlanAdjuster && (
              <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5 space-y-3">
                <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  Choose 2–4 practices to keep active (avoid overloading yourself):
                </p>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {STRATEGIES.map((strat) => {
                    const existingItem = workspace.actionItems.find(
                      (i) => i.strategyId === strat.id
                    );
                    const isActive = Boolean(existingItem?.active);
                    return (
                      <button
                        key={strat.id}
                        type="button"
                        onClick={() => onToggleActionActive(strat.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                          isActive
                            ? 'border-[#1F5E52] bg-[#ECF4F1] dark:border-[#4DA693] dark:bg-[#152D28]'
                            : 'border-[#E2E8E5] dark:border-[#243035] hover:bg-[#F7F9F8] dark:hover:bg-[#1B2428]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-[#172022] dark:text-[#EDF2F3]">
                            {strat.title}
                          </p>
                          <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                            {AREA_KNOWLEDGE[strat.areaId]?.title} · {strat.durationLabel}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] shrink-0">
                          {isActive ? 'Active' : 'Add'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeItems.length === 0 ? (
              <div className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
                  No daily actions selected yet. Take the quick personal assessment or click “Adjust Plan” to choose 2–3 starter exercises.
                </p>
                <button
                  type="button"
                  onClick={() => setShowPlanAdjuster(true)}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  Select Starter Actions
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeItems.map((item: ActionPlanItem) => {
                  const strat = STRATEGIES.find((s) => s.id === item.strategyId);
                  const isExpanded = expandedItemId === item.id;
                  return (
                    <article
                      key={item.id}
                      className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => onToggleActionDone(item.id)}
                            aria-label={`Mark ${item.title} as ${item.completedToday ? 'incomplete' : 'done today'}`}
                            className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                              item.completedToday
                                ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                                : 'border-[#CBD5D1] dark:border-[#3A4A4F] hover:border-[#1F5E52]'
                            }`}
                          >
                            {item.completedToday && <Check className="w-4 h-4" aria-hidden="true" />}
                          </button>

                          <div className="space-y-1">
                            <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                              {AREA_KNOWLEDGE[item.areaId]?.title} · {item.durationLabel} · Practiced{' '}
                              <span className="font-mono-tabular">{item.timesCompleted}</span>×
                            </p>
                            <h3
                              className={`text-base font-semibold ${
                                item.completedToday
                                  ? 'line-through text-[#6B7C7F] dark:text-[#7F9196]'
                                  : 'text-[#172022] dark:text-[#EDF2F3]'
                              }`}
                            >
                              {item.title}
                            </h3>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedItemId(isExpanded ? null : item.id)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] shrink-0 py-1"
                        >
                          <span>{isExpanded ? 'Hide guide' : 'Guide & reflect'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {isExpanded && strat && (
                        <div className="pt-4 border-t border-[#E2E8E5] dark:border-[#243035] space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
                            <div>
                              <p className="font-semibold text-[#172022] dark:text-[#EDF2F3] mb-1">
                                Why it was suggested
                              </p>
                              <p className="text-[#4C5B5E] dark:text-[#A4B3B6]">
                                {strat.whySuggested}
                              </p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#172022] dark:text-[#EDF2F3] mb-1">
                                Intended to help with
                              </p>
                              <p className="text-[#4C5B5E] dark:text-[#A4B3B6]">
                                {strat.intendedToHelpWith}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                              How to complete ({strat.durationLabel})
                            </p>
                            <ol className="space-y-1 text-sm text-[#4C5B5E] dark:text-[#A4B3B6] list-decimal list-inside">
                              {strat.howToComplete.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>

                          {strat.toolId && (
                            <button
                              type="button"
                              onClick={() => onOpenExercise(strat.toolId!)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                            >
                              <span>Launch Guided Interactive Exercise</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}

                          {/* Usefulness Reflection */}
                          <div className="bg-[#F7F9F8] dark:bg-[#0E1416] rounded-xl p-4 space-y-3">
                            <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                              Reflect on usefulness: {strat.reflectionPrompt}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {USEFULNESS_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    onRateAction(
                                      item.id,
                                      opt.value,
                                      reflectionDrafts[item.id] ?? item.reflectionNote
                                    )
                                  }
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                                    item.usefulness === opt.value
                                      ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                                      : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                maxLength={500}
                                value={reflectionDrafts[item.id] ?? item.reflectionNote}
                                onChange={(e) =>
                                  setReflectionDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                placeholder="Optional note on what worked or felt awkward..."
                                className="flex-1 rounded-lg border border-[#CBD5D1] dark:border-[#2F3E43] bg-white dark:bg-[#151D20] px-3 py-1.5 text-xs text-[#172022] dark:text-[#EDF2F3]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onRateAction(
                                    item.id,
                                    item.usefulness === 'unrated'
                                      ? 'somewhat_helpful'
                                      : item.usefulness,
                                    reflectionDrafts[item.id] ?? item.reflectionNote
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5D1] dark:border-[#2F3E43] text-[#172022] dark:text-[#EDF2F3]"
                              >
                                Save note
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Weekly Reflection & Plan Review */}
          <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  Weekly Reflection &amp; Adaptation
                </h2>
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
                  Review what actually helped this week and adjust your focus without pressure.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWeeklyForm((s) => !s)}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
              >
                {showWeeklyForm ? 'Close form' : 'Write Weekly Reflection'}
              </button>
            </div>

            {showWeeklyForm && (
              <form onSubmit={handleSaveReflection} className="space-y-4 pt-2 border-t border-[#E2E8E5] dark:border-[#243035]">
                <div>
                  <label className="block text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] mb-1.5">
                    How did your overall week feel?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'improving', label: 'Gradually improving' },
                        { id: 'steady', label: 'Steady' },
                        { id: 'fluctuating', label: 'Up and down' },
                        { id: 'harder_week', label: 'A harder week' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setOverallShift(s.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          overallShift === s.id
                            ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                            : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  maxLength={1000}
                  value={whatHelped}
                  onChange={(e) => setWhatHelped(e.target.value)}
                  placeholder="Which exercise or habit genuinely helped this week?"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={challengesNoticed}
                  onChange={(e) => setChallengesNoticed(e.target.value)}
                  placeholder="What pattern or friction showed up most?"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={planAdjustment}
                  onChange={(e) => setPlanAdjustment(e.target.value)}
                  placeholder="One realistic adjustment for next week..."
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  Save Reflection
                </button>
              </form>
            )}

            {workspace.reflections.length === 0 ? (
              <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
                No weekly reflections saved yet. Even a 3-sentence summary once a week helps you notice real progress.
              </p>
            ) : (
              <div className="space-y-3">
                {workspace.reflections.slice(0, 3).map((ref) => (
                  <div
                    key={ref.id}
                    className="p-4 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] space-y-1.5"
                  >
                    <p className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
                      {ref.weekLabel} · {ref.overallShift.replace('_', ' ')}
                    </p>
                    {ref.whatHelped && (
                      <p className="text-sm text-[#172022] dark:text-[#EDF2F3]">
                        <span className="font-medium">Helped:</span> {ref.whatHelped}
                      </p>
                    )}
                    {ref.planAdjustment && (
                      <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
                        <span className="font-medium">Adjustment:</span> {ref.planAdjustment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Learning Recommendations */}
          <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Recommended Evidence-Based Guides
              </h2>
              <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
                Understand the mechanics behind task paralysis, worry loops, intrusive thoughts, low mood, and sleep.
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateLearn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A] whitespace-nowrap shrink-0"
            >
              <span>Browse Learning Library</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </section>
        </div>

        {/* Right Column: Mood Check-In + History + Goals + Reminders */}
        <div className="lg:col-span-5 space-y-8">
          {/* Daily Check-In */}
          <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Daily Check-In
              </h2>
              <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
                Notice how mood, stress, energy, and sleep move together over time.
              </p>
            </div>

            <form onSubmit={handleSaveCheckIn} className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {['Steady', 'Calm', 'Tired', 'Anxious', 'Low', 'Focused'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setMoodLabel(lbl)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                      moodLabel === lbl
                        ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                        : 'border-[#E2E8E5] dark:border-[#243035] text-[#4C5B5E] dark:text-[#A4B3B6]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {[
                { label: 'Mood', val: moodRating, setter: setMoodRating },
                { label: 'Stress (1 low · 5 high)', val: stressLevel, setter: setStressLevel },
                { label: 'Energy', val: energyLevel, setter: setEnergyLevel },
                { label: 'Sleep quality', val: sleepQuality, setter: setSleepQuality },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => row.setter(n)}
                        className={`w-7 h-7 rounded-md font-mono-tabular text-xs font-medium border ${
                          row.val === n
                            ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                            : 'border-[#E2E8E5] dark:border-[#243035] text-[#4C5B5E] dark:text-[#9AAAB0]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <input
                type="text"
                maxLength={600}
                value={checkInNote}
                onChange={(e) => setCheckInNote(e.target.value)}
                placeholder="Brief note (e.g., slept better after stepping off screens)"
                className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  Log Today’s Check-In
                </button>
                {checkInSavedMsg && (
                  <span className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
                    Saved to your history
                  </span>
                )}
              </div>
            </form>

            {/* Mood History Table */}
            <div className="pt-4 border-t border-[#E2E8E5] dark:border-[#243035] space-y-3">
              <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Recent Mood &amp; Energy History
              </p>
              {recentCheckIns.length === 0 ? (
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                  Log your first check-in above to start observing patterns.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-[#6B7C7F] dark:text-[#86979C] border-b border-[#E2E8E5] dark:border-[#243035]">
                        <th className="py-2 pr-2 font-medium">Date</th>
                        <th className="py-2 pr-2 font-medium">State</th>
                        <th className="py-2 text-right font-medium">Mood</th>
                        <th className="py-2 text-right font-medium">Stress</th>
                        <th className="py-2 text-right font-medium">Sleep</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8E5] dark:divide-[#243035]">
                      {recentCheckIns.map((ci) => (
                        <tr key={ci.id}>
                          <td className="py-2 pr-2 font-mono-tabular text-[#4C5B5E] dark:text-[#9AAAB0]">
                            {ci.dateKey}
                          </td>
                          <td className="py-2 pr-2 font-medium text-[#172022] dark:text-[#EDF2F3]">
                            {ci.moodLabel}
                          </td>
                          <td className="py-2 text-right font-mono-tabular text-[#172022] dark:text-[#EDF2F3]">
                            {ci.moodRating}/5
                          </td>
                          <td className="py-2 text-right font-mono-tabular text-[#4C5B5E] dark:text-[#A4B3B6]">
                            {ci.stressLevel}/5
                          </td>
                          <td className="py-2 text-right font-mono-tabular text-[#4C5B5E] dark:text-[#A4B3B6]">
                            {ci.sleepQuality}/5
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Personal Goals */}
          <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Personal Goals
              </h2>
              {workspace.selectedGoals.length > 0 && (
                <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] mt-1">
                  Priorities: {workspace.selectedGoals.map((g) => GOAL_LABELS[g]).join(' · ')}
                </p>
              )}
            </div>

            <form onSubmit={handleSaveGoal} className="space-y-2.5">
              <input
                type="text"
                maxLength={120}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a realistic personal goal..."
                className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={250}
                  value={goalStep}
                  onChange={(e) => setGoalStep(e.target.value)}
                  placeholder="Next tiny step (optional)"
                  className="flex-1 rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
                />
                <select
                  value={goalArea}
                  onChange={(e) => setGoalArea(e.target.value as SupportAreaId)}
                  aria-label="Goal focus area"
                  className="rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-2.5 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
                >
                  {(Object.keys(AREA_KNOWLEDGE) as SupportAreaId[]).map((aid) => (
                    <option key={aid} value={aid}>
                      {AREA_KNOWLEDGE[aid].title}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  aria-label="Add goal"
                  className="px-3 py-2 rounded-xl bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            {workspace.goals.length === 0 ? (
              <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                No custom goals added yet. Keep goals concrete and kind to your current capacity.
              </p>
            ) : (
              <div className="space-y-2">
                {workspace.goals.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] flex items-start justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#172022] dark:text-[#EDF2F3]">
                        {g.title}
                      </p>
                      {g.stepNote && (
                        <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
                          {g.stepNote}
                        </p>
                      )}
                      <select
                        value={g.status}
                        onChange={(e) =>
                          onUpdateGoalStatus(g.id, e.target.value as PersonalGoal['status'])
                        }
                        aria-label={`Status for ${g.title}`}
                        className="text-xs text-[#1F5E52] dark:text-[#4DA693] bg-transparent font-medium focus:outline-none"
                      >
                        <option value="in_progress">In progress</option>
                        <option value="practicing">Practicing steadily</option>
                        <option value="achieved">Achieved</option>
                        <option value="paused">Paused</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(g.id)}
                      aria-label={`Remove ${g.title}`}
                      className="text-[#6B7C7F] hover:text-[#DC2626] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Gentle Reminders */}
          <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#1F5E52] dark:text-[#4DA693]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Upcoming Reminders
              </h2>
            </div>

            <form onSubmit={handleSaveReminder} className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={100}
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="Reminder (e.g., Screens off wind-down)"
                className="flex-1 min-w-[150px] rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
              />
              <input
                type="time"
                value={remTime}
                onChange={(e) => setRemTime(e.target.value)}
                aria-label="Reminder time"
                className="rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-2.5 py-2 font-mono-tabular text-xs text-[#172022] dark:text-[#EDF2F3]"
              />
              <select
                value={remCadence}
                onChange={(e) =>
                  setRemCadence(e.target.value as WellnessReminder['cadence'])
                }
                aria-label="Reminder cadence"
                className="rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-2.5 py-2 text-xs text-[#172022] dark:text-[#EDF2F3]"
              >
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekends">Weekends</option>
                <option value="weekly">Weekly</option>
              </select>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
              >
                Add
              </button>
            </form>

            {workspace.reminders.length === 0 ? (
              <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                No reminders set yet. Use gentle cues for sleep wind-down or daily check-ins.
              </p>
            ) : (
              <div className="space-y-2">
                {workspace.reminders.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035]"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]">
                        {r.title}
                      </p>
                      <p className="font-mono-tabular text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
                        {r.timeLabel} · {r.cadence}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleReminder(r.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                          r.enabled
                            ? 'bg-[#ECF4F1] text-[#1F5E52] dark:bg-[#152D28] dark:text-[#4DA693]'
                            : 'bg-[#E2E8E5] text-[#4C5B5E] dark:bg-[#243035] dark:text-[#9AAAB0]'
                        }`}
                      >
                        {r.enabled ? 'On' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(r.id)}
                        aria-label={`Delete reminder ${r.title}`}
                        className="text-[#6B7C7F] hover:text-[#DC2626] p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Companion Card */}
          <section className="bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#1F5E52] dark:text-[#4DA693]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-sans text-sm font-semibold">Need to talk something through?</h2>
            </div>
            <p className="text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
              Your AI reflection companion uses evidence-informed coaching to help you untangle thoughts or break down a sticky task — never judging or diagnosing.
            </p>
            <button
              type="button"
              onClick={onNavigateCompanion}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5E52] dark:text-[#4DA693] hover:underline"
            >
              <span>Start a calm conversation</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </section>
        </div>
      </div>
    </main>
  );
};
