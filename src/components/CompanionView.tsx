import React, { useState } from 'react';
import { LifeBuoy, Send, Shield, Trash2 } from 'lucide-react';
import { AREA_KNOWLEDGE } from '../data/supportContent';
import { GOAL_LABELS } from '../data/assessmentQuestions';
import { CompanionChatMessage, WorkspaceState } from '../types/wellness';

interface CompanionViewProps {
  workspace: WorkspaceState;
  onToggleShareContext: () => void;
  onOpenCrisisSupport: () => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  workspace,
  onToggleShareContext,
  onOpenCrisisSupport,
}) => {
  const [messages, setMessages] = useState<CompanionChatMessage[]>([
    {
      id: 'welcome_msg',
      role: 'assistant',
      content:
        'Hello. I am here to help you reflect calmly, break down overwhelming tasks, or think through a habit step by step. I am not a clinician or diagnostic tool — what is on your mind today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const starterPrompts = [
    'Help me shrink one task I have been avoiding into a 3-minute start.',
    'I keep replaying a worry in my head — walk me through sorting what I can control.',
    'My sleep schedule drifted this week. Help me plan a realistic reset.',
    'Help me prepare a kind, clear boundary to say no without guilt.',
  ];

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    const userMessage: CompanionChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const latestCheckIn = workspace.checkIns[0];
      const contextPayload = workspace.profile.shareContextWithAI
        ? {
            ageGroup: workspace.profile.ageGroup,
            activeAreas: workspace.activeAreas.map((id) => AREA_KNOWLEDGE[id]?.title || id),
            selectedGoals: workspace.selectedGoals.map((g) => GOAL_LABELS[g] || g),
            recentMoodSummary: latestCheckIn
              ? `Recent state: ${latestCheckIn.moodLabel}, mood ${latestCheckIn.moodRating}/5, stress ${latestCheckIn.stressLevel}/5, sleep ${latestCheckIn.sleepQuality}/5.`
              : undefined,
          }
        : {
            ageGroup: workspace.profile.ageGroup,
          };

      const res = await fetch('/api/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          context: contextPayload,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach your companion right now.');
      }

      const assistantMsg: CompanionChatMessage = {
        id: `ai_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Consent Control */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8E5] dark:border-[#243035]">
        <div>
          <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
            Supportive Reflection Companion · Non-Diagnostic Guidance
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
            Reflect &amp; Problem-Solve Together
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleShareContext}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              workspace.profile.shareContextWithAI
                ? 'border-[#1F5E52] bg-[#ECF4F1] text-[#1F5E52] dark:border-[#4DA693] dark:bg-[#152D28] dark:text-[#4DA693]'
                : 'border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {workspace.profile.shareContextWithAI
                ? 'Context shared: Active areas & goals'
                : 'Context private: General mode'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenCrisisSupport}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022] dark:hover:text-[#EDF2F3]"
          >
            <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Crisis Help</span>
          </button>
        </div>
      </section>

      {/* Starter Prompts */}
      <div className="flex flex-wrap gap-2">
        {starterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void sendMessage(prompt)}
            disabled={loading}
            className="text-left px-3.5 py-2 rounded-xl text-xs border border-[#E2E8E5] dark:border-[#243035] bg-white dark:bg-[#151D20] text-[#4C5B5E] dark:text-[#A4B3B6] hover:border-[#1F5E52] dark:hover:border-[#4DA693] hover:text-[#172022] dark:hover:text-[#EDF2F3] transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-5 sm:p-6 space-y-5 min-h-[380px] flex flex-col justify-between">
        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]'
                    : 'bg-[#F7F9F8] dark:bg-[#0E1416] text-[#172022] dark:text-[#EDF2F3] border border-[#E2E8E5] dark:border-[#243035]'
                }`}
              >
                {msg.content}
              </div>
              <span className="font-mono-tabular text-[11px] text-[#6B7C7F] dark:text-[#86979C] mt-1 px-1">
                {msg.role === 'user' ? 'You' : 'MindSpace Companion'} · {msg.timestamp}
              </span>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0] italic">
              Thinking carefully...
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="pt-4 border-t border-[#E2E8E5] dark:border-[#243035] flex items-center gap-3"
        >
          <input
            type="text"
            maxLength={1500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share what is on your mind or ask for a practical next step..."
            className="flex-1 rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-4 py-2.5 text-sm text-[#172022] dark:text-[#EDF2F3] focus:outline-none focus:border-[#1F5E52] dark:focus:border-[#4DA693]"
          />
          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: 'welcome_reset',
                  role: 'assistant',
                  content: 'Conversation cleared. Whenever you are ready, what would you like to talk through?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ])
            }
            aria-label="Clear conversation"
            className="p-2.5 rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#9AAAB0] hover:text-[#172022]"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16] disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </main>
  );
};
