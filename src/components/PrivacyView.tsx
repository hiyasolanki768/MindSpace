import React, { useState } from 'react';
import { Download, LogIn, LogOut, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { AgeGroup, ThemeMode, WorkspaceState } from '../types/wellness';
import { exportWorkspaceJson } from '../services/persistence';

interface PrivacyViewProps {
  workspace: WorkspaceState;
  isSignedIn: boolean;
  userEmail: string | null;
  hasLocalDataToImport: boolean;
  authBusy: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onImportLocalToCloud: () => void;
  onUpdateDisplayName: (name: string) => void;
  onChangeAgeGroup: (age: AgeGroup) => void;
  onToggleShareContextAI: () => void;
  onToggleTheme: () => void;
  onDeleteAllData: () => Promise<void>;
}

export const PrivacyView: React.FC<PrivacyViewProps> = ({
  workspace,
  isSignedIn,
  userEmail,
  hasLocalDataToImport,
  authBusy,
  onSignInGoogle,
  onSignOut,
  onImportLocalToCloud,
  onUpdateDisplayName,
  onChangeAgeGroup,
  onToggleShareContextAI,
  onToggleTheme,
  onDeleteAllData,
}) => {
  const [nameInput, setNameInput] = useState(workspace.profile.displayName);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateDisplayName(nameInput.trim());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAllData();
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
          Privacy, Security &amp; Personal Controls
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
          Your Data &amp; Consent Settings
        </h1>
        <p className="text-sm text-[#4C5B5E] dark:text-[#A4B3B6]">
          Mental wellness records are deeply personal. You decide whether data stays strictly in this browser or syncs privately to your verified account, and you can export or erase everything at any time.
        </p>
      </div>

      {/* Account & Storage Mode */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#1F5E52] dark:text-[#4DA693]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-sans text-base font-semibold text-[#172022] dark:text-[#EDF2F3]">
                {isSignedIn ? 'Private Cloud Account Connected' : 'Anonymous Local Browser Mode'}
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
              {isSignedIn
                ? `Signed in as ${userEmail || workspace.profile.displayName}. Your documents are owner-locked in Firestore so no other user can read or list them.`
                : 'Currently storing your reflections only in this browser’s local storage. Nothing is uploaded to any database unless you sign in.'}
            </p>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out (Switch to anonymous)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white hover:bg-[#184C42] dark:bg-[#4DA693] dark:text-[#071A16]"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authBusy ? 'Connecting...' : 'Sign in with Google to Sync'}</span>
            </button>
          )}
        </div>

        {isSignedIn && hasLocalDataToImport && (
          <div className="p-4 rounded-xl bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#172022] dark:text-[#EDF2F3]">
              You also have an anonymous session saved in this browser. Would you like to copy it into your cloud account?
            </p>
            <button
              type="button"
              onClick={onImportLocalToCloud}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
            >
              Import Browser Session
            </button>
          </div>
        )}
      </section>

      {/* Personal Preferences & Consent */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
          Profile &amp; Consent Preferences
        </h2>

        <form onSubmit={handleSaveName} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label
              htmlFor="display-name-input"
              className="block text-xs font-medium text-[#4C5B5E] dark:text-[#9AAAB0] mb-1.5"
            >
              Preferred name or nickname
            </label>
            <input
              id="display-name-input"
              type="text"
              maxLength={60}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5D1] dark:border-[#2F3E43] bg-[#F7F9F8] dark:bg-[#0E1416] px-3.5 py-2 text-sm text-[#172022] dark:text-[#EDF2F3]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
          >
            Save Name
          </button>
          {savedNotice && (
            <span className="text-xs text-[#1F5E52] dark:text-[#4DA693]">Saved</span>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8E5] dark:border-[#243035]">
          <div>
            <p className="text-sm font-medium text-[#172022] dark:text-[#EDF2F3]">
              Age-appropriate safeguarding framing
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
              Adjusts school/guardian vs adult support language.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFF4F2] dark:bg-[#1C262A]">
            {(
              [
                { id: 'adult', label: 'Adult (18+)' },
                { id: 'teen', label: 'Teen (13–17)' },
                { id: 'prefer_not_to_say', label: 'Skip' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeAgeGroup(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  workspace.profile.ageGroup === opt.id
                    ? 'bg-white dark:bg-[#151D20] text-[#172022] dark:text-[#EDF2F3]'
                    : 'text-[#4C5B5E] dark:text-[#9AAAB0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8E5] dark:border-[#243035]">
          <div>
            <p className="text-sm font-medium text-[#172022] dark:text-[#EDF2F3]">
              Share focus areas &amp; goals with AI Companion
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
              Off by default. Turn on only if you want tailored responses without repeating your context.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleShareContextAI}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              workspace.profile.shareContextWithAI
                ? 'bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]'
                : 'border border-[#CBD5D1] dark:border-[#2F3E43] text-[#4C5B5E] dark:text-[#A4B3B6]'
            }`}
          >
            {workspace.profile.shareContextWithAI ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8E5] dark:border-[#243035]">
          <div>
            <p className="text-sm font-medium text-[#172022] dark:text-[#EDF2F3]">
              Appearance
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
              Switch between light and dark workspace modes.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3]"
          >
            {workspace.profile.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Export & Permanent Deletion */}
      <section className="bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#172022] dark:text-[#EDF2F3]">
          Export &amp; Permanent Deletion
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => exportWorkspaceJson(workspace)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-[#CBD5D1] dark:border-[#2C3A3F] text-[#172022] dark:text-[#EDF2F3] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download My Data (JSON)</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete All My Data</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-2.5">
              <span className="text-xs text-red-800 dark:text-red-200">
                Permanently erase all assessments, check-ins, goals, and notes?
              </span>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-700 text-white hover:bg-red-800 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Erase'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#4C5B5E] dark:text-[#A4B3B6]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
