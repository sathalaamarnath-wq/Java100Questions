import { useEffect, useState } from 'react';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { TargetRole } from '../types/interview';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

const ROLES: TargetRole[] = [
  'Junior Java Dev',
  'Mid-Level Backend',
  'Senior Java Engineer',
  'Staff / Architect',
];

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { user, profile, theme, toggleTheme, updatePreferences, signInWithGoogle, signOutUser } =
    useStudy();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [targetRole, setTargetRole] = useState<TargetRole>(profile.targetRole);
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoal);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDisplayName(profile.displayName);
      setTargetRole(profile.targetRole);
      setDailyGoal(profile.dailyGoal);
    }
  }, [open, profile]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updatePreferences({
      displayName: displayName.trim() || 'Java Developer',
      targetRole,
      dailyGoal,
    });
    setSaving(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefs-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="prefs-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Study Preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {user ? (
              <span>Signed in with Google · Cloud sync enabled ({user.email})</span>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span>Local browser mode · Sign in to sync across devices</span>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-blue-700 dark:text-blue-400 font-medium hover:underline whitespace-nowrap shrink-0"
                >
                  Sign in
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="pref-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Display Name
            </label>
            <input
              id="pref-name"
              type="text"
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="pref-role"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Target Backend Level
            </label>
            <select
              id="pref-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value as TargetRole)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pref-goal"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Daily Question Target
              </label>
              <span className="text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {dailyGoal} / day
              </span>
            </div>
            <input
              id="pref-goal"
              type="range"
              min={5}
              max={50}
              step={5}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full accent-blue-700 dark:accent-blue-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Appearance
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            {user ? (
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-400 hover:underline"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
