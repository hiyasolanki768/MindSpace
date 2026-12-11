import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { ExerciseToolId } from '../types/wellness';

interface InteractiveToolsViewProps {
  activeTool: ExerciseToolId;
  onSelectTool: (tool: ExerciseToolId) => void;
}

const TOOL_TABS: Array<{ id: ExerciseToolId; label: string; area: string }> = [
  { id: 'task_breakdown', label: 'Task Start & Focus', area: 'Attention' },
  { id: 'worry_container', label: 'Worry Container', area: 'Anxiety' },
  { id: 'urge_delay', label: 'Urge Delay (ERP)', area: 'Repetitive Urges' },
  { id: 'behavioral_activation', label: 'Tiny Action Step', area: 'Mood & Energy' },
  { id: 'sleep_wind_down', label: 'Evening Wind-Down', area: 'Sleep Routine' },
  { id: 'paced_breathing', label: '4-4-6 Breathing', area: 'Grounding' },
  { id: 'boundary_script', label: 'Boundary Scripts', area: 'Confidence' },
];

export const InteractiveToolsView: React.FC<InteractiveToolsViewProps> = ({
  activeTool,
  onSelectTool,
}) => {
  // Task Breakdown & 15-min Timer
  const [taskName, setTaskName] = useState('');
  const [step1, setStep1] = useState('');
  const [step2, setStep2] = useState('');
  const [step3, setStep3] = useState('');
  const [focusSeconds, setFocusSeconds] = useState(15 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Worry Container
  const [worryText, setWorryText] = useState('');
  const [controllable, setControllable] = useState<'yes' | 'partial' | 'no'>('partial');
  const [worryNextStep, setWorryNextStep] = useState('');
  const [balancedView, setBalancedView] = useState('');
  const [worrySaved, setWorrySaved] = useState(false);

  // Urge Delay (10-min)
  const [urgeText, setUrgeText] = useState('');
  const [urgeInitialRating, setUrgeInitialRating] = useState(4);
  const [urgeAfterRating, setUrgeAfterRating] = useState<number | null>(null);
  const [delaySeconds, setDelaySeconds] = useState(10 * 60);
  const [delayRunning, setDelayRunning] = useState(false);

  // Behavioral Activation
  const [energyBand, setEnergyBand] = useState<'low' | 'medium' | 'steady'>('low');
  const [chosenTinyStep, setChosenTinyStep] = useState<string | null>(null);

  // Sleep Wind-Down
  const [targetWakeTime, setTargetWakeTime] = useState('07:30');
  const [windDownChecks, setWindDownChecks] = useState<string[]>([]);

  // Paced Breathing
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0); // 14s cycle: 0..3 inhale, 4..7 hold, 8..13 exhale

  // Boundary Builder
  const [boundaryScenario, setBoundaryScenario] = useState('overloaded');
  const [customBoundary, setCustomBoundary] = useState('');

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  useEffect(() => {
    if (!delayRunning) return;
    const id = window.setInterval(() => {
      setDelaySeconds((prev) => {
        if (prev <= 1) {
          setDelayRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [delayRunning]);

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => {
      setBreathTick((prev) => (prev + 1) % 14);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const breathPhase =
    breathTick < 4
      ? { label: 'Inhale slowly', count: 4 - breathTick }
      : breathTick < 8
      ? { label: 'Hold gently', count: 8 - breathTick }
      : { label: 'Exhale longer', count: 14 - breathTick };

  const activationSuggestions: Record<'low' | 'medium' | 'steady', string[]> = {
    low: [
      'Drink one full glass of water and open a window for 2 minutes of daylight.',
      'Put on one song and tidy only the surface right in front of you.',
      'Step outside onto the porch or sidewalk for 5 slow minutes with no phone.',
    ],
    medium: [
      'Reply to one low-stakes message you have been putting off.',
      'Take a 10-minute brisk walk around the block.',
      'Prepare one simple, nourishing snack or meal.',
    ],
    steady: [
      'Spend 15 minutes on a hobby or creative project with zero perfection target.',
      'Call or meet a friend for a brief catch-up.',
      'Plan one enjoyable non-screen activity for this weekend.',
    ],
  };

  const boundaryTemplates: Record<string, string> = {
    overloaded:
      'Thank you for thinking of me. My plate is full through Thursday, so I cannot take this on right now — I can revisit it next Monday if that still helps.',
    unclear_request:
      'I want to make sure I help properly. Could you clarify the priority and deadline so I can check whether it fits my schedule?',
    social_battery:
      'I really appreciate the invite. I am protecting a quiet evening tonight to recharge, and would love to catch up later this week.',
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
          Interactive Evidence-Based Exercises
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
          Guided Self-Help Tools
        </h1>
        <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] max-w-2xl">
          Practical exercises designed around cognitive behavioral, executive-function, and nervous-system regulation strategies.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-[#EFF4F2] dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035]">
        {TOOL_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTool(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTool === tab.id
                ? 'bg-white dark:bg-[#1E2A2E] text-[#172022] dark:text-[#EDF2F3] shadow-xs'
                : 'text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Tool Workspace */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-8">
        {activeTool === 'task_breakdown' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  3-Step Task Start &amp; 15-Minute Focus Block
                </h2>
                <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-1">
                  Shrink an avoided task into tiny physical movements so your brain stops treating it as a wall.
                </p>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Task you are avoiding (e.g., History essay draft)"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <input
                  type="text"
                  value={step1}
                  onChange={(e) => setStep1(e.target.value)}
                  placeholder="Tiny Step 1 (under 60s): e.g., Open blank doc & title it"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <input
                  type="text"
                  value={step2}
                  onChange={(e) => setStep2(e.target.value)}
                  placeholder="Tiny Step 2: e.g., Write 3 messy bullet points"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
                <input
                  type="text"
                  value={step3}
                  onChange={(e) => setStep3(e.target.value)}
                  placeholder="Tiny Step 3: e.g., Draft only the opening paragraph"
                  className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 text-center space-y-5">
              <p className="text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0]">
                Protected Focus Window
              </p>
              <p className="font-mono-tabular text-5xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                {formatTimer(focusSeconds)}
              </p>
              <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
                {focusSeconds === 0
                  ? '15 minutes complete — pause or keep going if momentum feels good.'
                  : 'You only have to stay with Step 1 until the timer finishes.'}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  {focusRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{focusRunning ? 'Pause' : 'Start 15 min'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusSeconds(15 * 60);
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTool === 'worry_container' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Structured Worry Container &amp; Control Sort
              </h2>
              <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-1">
                Separate actionable problem-solving from uncertain "what if" loops.
              </p>
            </div>
            <textarea
              rows={3}
              value={worryText}
              onChange={(e) => setWorryText(e.target.value)}
              placeholder="What specific worry is looping right now?"
              className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-3 text-sm text-[#172022] dark:text-[#EDF2F3]"
            />
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]">
                Is this within your direct control today?
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'yes', label: 'Yes — I can act on it' },
                  { id: 'partial', label: 'Partially — some parts are uncertain' },
                  { id: 'no', label: 'No — outside my control right now' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setControllable(opt.id as 'yes' | 'partial' | 'no')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                      controllable === opt.id
                        ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                        : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {controllable !== 'no' && (
              <input
                type="text"
                value={worryNextStep}
                onChange={(e) => setWorryNextStep(e.target.value)}
                placeholder="One realistic, small action you can take within 24 hours..."
                className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
              />
            )}
            <textarea
              rows={2}
              value={balancedView}
              onChange={(e) => setBalancedView(e.target.value)}
              placeholder="Balanced reality check: What would you say to a close friend carrying this worry?"
              className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setWorrySaved(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
              >
                Contain Worry for Today
              </button>
              {worrySaved && (
                <span className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
                  Contained. Remind yourself you already examined this today.
                </span>
              )}
            </div>
          </div>
        )}

        {activeTool === 'urge_delay' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Thought Labeling &amp; 10-Minute Urge Delay
              </h2>
              <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                When an intrusive thought or urge to check/repeat hits, the brain sends a false alarm. Waiting 10 minutes without performing the ritual lets your nervous system learn that distress drops on its own.
              </p>
              <input
                type="text"
                value={urgeText}
                onChange={(e) => setUrgeText(e.target.value)}
                placeholder="Label the urge neutrally (e.g., Urge to re-check sent message)"
                className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3]"
              />
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]">
                  Distress right now (1–5):
                </span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setUrgeInitialRating(n)}
                      className={`w-8 h-8 rounded-lg font-mono-tabular text-xs font-medium border ${
                        urgeInitialRating === n
                          ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                          : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]">
                  Distress after waiting:
                </span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setUrgeAfterRating(n)}
                      className={`w-8 h-8 rounded-lg font-mono-tabular text-xs font-medium border ${
                        urgeAfterRating === n
                          ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                          : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 text-center space-y-5">
              <p className="text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0]">
                Ride the Wave Without Checking
              </p>
              <p className="font-mono-tabular text-5xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                {formatTimer(delaySeconds)}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDelayRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
                >
                  {delayRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{delayRunning ? 'Pause' : 'Start 10-Min Delay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDelayRunning(false);
                    setDelaySeconds(10 * 60);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTool === 'behavioral_activation' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                Low-Energy Tiny Activation Step
              </h2>
              <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-1">
                Match one doable 5-to-10-minute step to the energy you actually have right now.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'low', label: 'Very low energy' },
                { id: 'medium', label: 'Moderate energy' },
                { id: 'steady', label: 'Steady energy' },
              ].map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => {
                    setEnergyBand(band.id as 'low' | 'medium' | 'steady');
                    setChosenTinyStep(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                    energyBand === band.id
                      ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                      : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              {activationSuggestions[energyBand].map((step) => {
                const picked = chosenTinyStep === step;
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setChosenTinyStep(step)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                      picked
                        ? 'border-[#1F5E52] bg-[#ECF4F1] dark:border-[#4DA693] dark:bg-[#152D28]'
                        : 'border-[#E2E8E5] dark:border-[#243035]'
                    }`}
                  >
                    <span className="text-sm text-[#172022] dark:text-[#EDF2F3]">{step}</span>
                    {picked && <Check className="w-4 h-4 text-[#1F5E52] dark:text-[#4DA693]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTool === 'sleep_wind_down' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
                  Evening Wind-Down &amp; Wake Anchor
                </h2>
                <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6] mt-1">
                  A consistent wake anchor and dim low-stimulation transition build stronger sleep drive than forcing yourself to sleep early.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="wake-anchor-time"
                  className="text-xs font-medium text-[#172022] dark:text-[#EDF2F3]"
                >
                  Consistent wake-up anchor:
                </label>
                <input
                  id="wake-anchor-time"
                  type="time"
                  value={targetWakeTime}
                  onChange={(e) => setTargetWakeTime(e.target.value)}
                  className="rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3 py-1.5 font-mono-tabular text-xs text-[#172022] dark:text-[#EDF2F3]"
                />
              </div>
              <div className="space-y-2">
                {[
                  'Park phone/laptop across the room 25 minutes before bed',
                  'Switch to dim warm lighting instead of overhead bulbs',
                  'Brain-dump tomorrow’s single top priority onto paper',
                  'Only get into bed when eyelids feel genuinely heavy',
                ].map((cue) => {
                  const checked = windDownChecks.includes(cue);
                  return (
                    <button
                      key={cue}
                      type="button"
                      onClick={() =>
                        setWindDownChecks((prev) =>
                          prev.includes(cue) ? prev.filter((c) => c !== cue) : [...prev, cue]
                        )
                      }
                      className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 ${
                        checked
                          ? 'border-[#1F5E52] bg-[#ECF4F1] dark:border-[#4DA693] dark:bg-[#152D28]'
                          : 'border-[#E2E8E5] dark:border-[#243035]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                            : 'border-[#CBD5D1] dark:border-[#3A4A4F]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm text-[#172022] dark:text-[#EDF2F3]">{cue}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E2E8E5] dark:border-[#243035]">
              <img
                src="/src/assets/images/guide_sleep_evening_1796971287484.jpg"
                alt="Quiet evening bedside lamp and soft linen bedding"
                referrerPolicy="no-referrer"
                className="w-full h-64 object-cover"
              />
            </div>
          </div>
        )}

        {activeTool === 'paced_breathing' && (
          <div className="max-w-xl mx-auto text-center space-y-6 py-4">
            <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
              4-4-6 Paced Breathing &amp; Grounding
            </h2>
            <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
              Longer exhales activate your parasympathetic calm response within 60–90 seconds.
            </p>
            <div className="flex flex-col items-center justify-center py-6 space-y-4">
              <div
                className="w-40 h-40 rounded-full border-2 border-[#1F5E52] dark:border-[#4DA693] bg-[#ECF4F1] dark:bg-[#132925] flex flex-col items-center justify-center transition-transform duration-700"
                style={{
                  transform: !breathingActive
                    ? 'scale(1)'
                    : breathTick < 4
                    ? 'scale(1.16)'
                    : breathTick < 8
                    ? 'scale(1.16)'
                    : 'scale(0.92)',
                }}
              >
                <span className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693]">
                  {breathingActive ? breathPhase.label : 'Ready'}
                </span>
                <span className="font-mono-tabular text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1">
                  {breathingActive ? `${breathPhase.count}s` : '4·4·6'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBreathTick(0);
                  setBreathingActive((b) => !b);
                }}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
              >
                {breathingActive ? 'Stop Pacer' : 'Begin Guided Breathing'}
              </button>
            </div>
          </div>
        )}

        {activeTool === 'boundary_script' && (
          <div className="max-w-2xl space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
              Respectful Boundary Script Builder
            </h2>
            <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
              Clear boundaries are brief, calm, and do not require over-explaining or apologizing.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'overloaded', label: 'Saying no when overloaded' },
                { id: 'unclear_request', label: 'Asking for clarity first' },
                { id: 'social_battery', label: 'Protecting quiet rest' },
              ].map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setBoundaryScenario(sc.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                    boundaryScenario === sc.id
                      ? 'border-[#1F5E52] bg-[#1F5E52] text-white dark:border-[#4DA693] dark:bg-[#4DA693] dark:text-[#071A16]'
                      : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={customBoundary || boundaryTemplates[boundaryScenario]}
              onChange={(e) => setCustomBoundary(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-3 text-sm text-[#172022] dark:text-[#EDF2F3]"
            />
            <button
              type="button"
              onClick={() => setCustomBoundary('')}
              className="text-xs font-medium text-[#1F5E52] dark:text-[#4DA693] hover:underline"
            >
              Reset to template
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
